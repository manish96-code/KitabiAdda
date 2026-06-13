<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Rider;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\RiderAssignment;
use App\Events\RiderAcceptedOrder;
use App\Events\OrderStatusUpdated;
use App\Events\RiderOnlineStatusChanged;
use App\Notifications\OrderDeliveredNotification;
use App\Notifications\UserRegisteredNotification;
use App\Services\RiderProfileService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;
use App\Services\ImageKitService;
use Illuminate\Support\Str;

class RiderController extends Controller
{
    public function dashboard()
    {
        $user = Auth::user();
        $rider = $user ? $user->rider : null;

        $orders = [];
        if ($rider) {
            $orders = Order::with(['user', 'payment', 'items.book.seller.seller', 'assignments'])
                ->where('rider_id', $rider->id)
                ->latest()
                ->get();
        }

        return inertia('Rider/Dashboard', [
            'rider'  => $rider,
            'orders' => $orders
        ]);
    }

    public function history()
    {
        $user = Auth::user();
        $rider = $user ? $user->rider : null;

        $orders = collect();
        if ($rider) {
            // Get all unique order IDs this rider has ANY assignment record for
            $assignedOrderIds = RiderAssignment::where('rider_id', $rider->id)
                ->distinct()
                ->pluck('order_id')
                ->toArray();

            $orders = Order::with(['user', 'payment', 'items.book.seller.seller', 'assignments'])
                ->where(function ($query) use ($rider, $assignedOrderIds) {
                    $query->where('rider_id', $rider->id)
                          ->orWhereIn('id', $assignedOrderIds);
                })
                ->latest()
                ->get()
                ->map(function ($order) use ($rider) {
                    if ($order->rider_id !== $rider->id) {
                        $lastAction = $order->assignments
                            ->where('rider_id', $rider->id)
                            ->sortByDesc('created_at')
                            ->first();
                        $order->rider_status = $lastAction?->action ?? 'rejected';
                    }
                    return $order;
                });
        }

        return inertia('Rider/History', [
            'rider'  => $rider,
            'orders' => $orders,
        ]);
    }

    public function showOrder($id)
    {
        $user = Auth::user();
        $rider = $user ? $user->rider : null;

        if (!$rider) {
            abort(403, 'Unauthorized access.');
        }

        // Allow access if rider is currently assigned OR has ANY assignment record for this order
        $hasAccess = Order::where('id', $id)
            ->where(function ($query) use ($rider) {
                $query->where('rider_id', $rider->id)
                      ->orWhereHas('assignments', function ($q) use ($rider) {
                          $q->where('rider_id', $rider->id);
                      });
            })
            ->exists();

        if (!$hasAccess) {
            abort(403, 'You do not have access to this order.');
        }

        $order = Order::with(['user', 'payment', 'items.book.seller.seller', 'assignments.performer'])
            ->findOrFail($id);

        // If this rider is not currently assigned, derive their last action
        if ($order->rider_id !== $rider->id) {
            $lastAction = $order->assignments
                ->where('rider_id', $rider->id)
                ->sortByDesc('created_at')
                ->first();
            $order->rider_status = $lastAction?->action ?? 'rejected';
        }

        return inertia('Rider/Show', [
            'rider' => $rider,
            'order' => $order,
        ]);
    }

    // Rider accepts delivery request
    public function acceptOrder($id)
    {
        $rider = Auth::user()->rider;
        $order = Order::where('rider_id', $rider->id)->findOrFail($id);

        // Only allow accepting if still pending
        if ($order->rider_status !== 'pending') {
            return back()->with('error', 'This delivery request has already been processed.');
        }

        // Generate 6-digit OTP
        $otp = str_pad(mt_rand(0, 999999), 6, '0', STR_PAD_LEFT);

        $order->update([
            'rider_status'           => 'accepted',
            'delivery_otp'           => $otp,
            'delivery_otp_expires_at' => now()->addHours(24),
        ]);

        // Log event
        RiderAssignment::create([
            'rider_id'     => $rider->id,
            'order_id'     => $order->id,
            'action'       => 'accepted',
            'performed_by' => Auth::id(),
        ]);

        // notify to customer and admin
        broadcast(new RiderAcceptedOrder($order))->toOthers();

        return back()->with('success', 'Order delivery request accepted successfully!');
    }

    // Rider rejects request
    public function rejectOrder($id)
    {
        $rider = Auth::user()->rider;
        $order = Order::where('rider_id', $rider->id)->findOrFail($id);

        if ($order->rider_status !== 'pending') {
            return back()->with('error', 'This delivery request has already been processed.');
        }

        // Log rejection in rider_assignments (replaces JSON rider_rejections)
        RiderAssignment::create([
            'rider_id'     => $rider->id,
            'order_id'     => $order->id,
            'action'       => 'rejected',
            'performed_by' => Auth::id(),
        ]);

        // Clear rider assignment so admin can re-assign
        $order->update([
            'rider_id'     => null,
            'rider_status' => null,
        ]);

        // Broadcast rejection
        broadcast(new OrderStatusUpdated($order, 'Rider rejected the delivery request.'))->toOthers();

        return back()->with('success', 'Order delivery request declined.');
    }

    // Rider marks an individual order item as picked up from seller
    public function pickupItem($orderId, $itemId)
    {
        $rider = Auth::user()->rider;
        $order = Order::where('rider_id', $rider->id)->findOrFail($orderId);

        if (!in_array($order->rider_status, ['accepted', 'picking_up'])) {
            return back()->with('error', 'You cannot pick up items in the current status.');
        }

        $item = $order->items()->findOrFail($itemId);
        $item->update(['picked_up_at' => now()]);

        // Update rider_status to picking_up
        if ($order->rider_status === 'accepted') {
            $order->update(['rider_status' => 'picking_up']);

            RiderAssignment::create([
                'rider_id'     => $rider->id,
                'order_id'     => $order->id,
                'action'       => 'picking_up',
                'performed_by' => Auth::id(),
            ]);
        }

        // Broadcast status update
        broadcast(new OrderStatusUpdated($order, 'Rider picked up an item from seller.'))->toOthers();

        return back()->with('success', 'Item marked as picked up.');
    }

    // Rider marks order as on the way (all items should be picked up)
    public function markOnTheWay($orderId)
    {
        $rider = Auth::user()->rider;
        $order = Order::where('rider_id', $rider->id)->findOrFail($orderId);

        if (!in_array($order->rider_status, ['accepted', 'picking_up'])) {
            return back()->with('error', 'Cannot update status. Invalid current state.');
        }

        // Check if all items are picked up
        if (!$order->isPickupComplete()) {
            return back()->with('error', 'Please pick up all items from sellers before proceeding.');
        }

        $order->update([
            'rider_status' => 'on_the_way',
            'status'       => 'shipped',
        ]);

        // Log event
        RiderAssignment::create([
            'rider_id'     => $rider->id,
            'order_id'     => $order->id,
            'action'       => 'on_the_way',
            'performed_by' => Auth::id(),
        ]);

        broadcast(new OrderStatusUpdated($order, 'Rider is on the way to deliver your order.'))->toOthers();

        return back()->with('success', 'Status updated to On The Way!');
    }

    // Rider delivers order with OTP verification
    public function deliverOrder(Request $request, $orderId)
    {
        $request->validate([
            'otp' => 'required|string|size:6',
        ]);

        $rider = Auth::user()->rider;
        $order = Order::where('rider_id', $rider->id)->findOrFail($orderId);

        if ($order->rider_status !== 'on_the_way') {
            throw ValidationException::withMessages([
                'otp' => 'Order must be on the way before delivery confirmation.'
            ]);
        }

        // Verify OTP
        if ($order->delivery_otp !== $request->otp) {
            throw ValidationException::withMessages([
                'otp' => 'Invalid OTP. Please check and try again.'
            ]);
        }

        // Check OTP expiry
        if ($order->delivery_otp_expires_at && now()->isAfter($order->delivery_otp_expires_at)) {
            throw ValidationException::withMessages([
                'otp' => 'OTP has expired. Please contact admin support.'
            ]);
        }

        $order->update([
            'rider_status' => 'delivered',
            'delivered_at' => now(),
            'status'       => 'delivered',
            'delivery_otp' => null,
            'delivery_otp_expires_at' => null,
        ]);

        // Log event
        RiderAssignment::create([
            'rider_id'     => $rider->id,
            'order_id'     => $order->id,
            'action'       => 'delivered',
            'performed_by' => Auth::id(),
        ]);

        if ($order->payment) {
            $order->payment->update([
                'payment_status' => 'success',
            ]);
        }

        // Notify customer
        if ($order->user) {
            $order->user->notify(new OrderDeliveredNotification($order));
        }

        broadcast(new OrderStatusUpdated($order, 'Order has been delivered successfully!'))->toOthers();

        return back()->with('success', 'Order delivered successfully! Great work! 🎉');
    }

    public function register()
    {
        $user = Auth::user();
        $rider = ($user && $user->role === 'rider') ? $user->rider : null;

        $step = 1;
        if ($user && $rider) {
            $step = $rider->getCurrentStep();
            if ($step === 4) {
                if ($rider->status === 'approved') {
                    return redirect()->route('rider.dashboard');
                }
                
                Auth::logout();
                request()->session()->invalidate();
                request()->session()->regenerateToken();
                return redirect()->route('rider.login')->with('error', 'Your rider account is pending approval from the admin.');
            }
        }

        return inertia('auth/Rider/Register', [
            'step' => $step,
            'user' => $user,
            'rider' => $rider
        ]);
    }

    public function registerSave(Request $request)
    {
        // 1. If guest, register user & rider first (Step 1)
        if (!Auth::check()) {
            $data = $request->validate([
                'name' => 'required|string|min:3|max:25|regex:/^[a-zA-Z\s]+$/',
                'email' => 'required|email|unique:users,email',
                'phone' => 'required|numeric|unique:users,mobile|regex:/^[6-9][0-9]{9}$/',
                'password' => 'required|min:6|max:16',
            ]);

            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'mobile' => $data['phone'],
                'password' => $data['password'],
                'role' => 'rider',
                'account_status' => 'active',
            ]);

            $user->rider()->create(['status' => 'pending']);

            // Notify admins
            $admins = User::where('role', 'admin')->get();
            Notification::send($admins, new UserRegisteredNotification($user, 'rider'));

            Auth::login($user);

            return redirect()->route('rider.register');
        }

        // 2. Authenticated Rider Updates (Step 2 and Step 3)
        $user = Auth::user();
        if ($user->role !== 'rider') {
            return redirect()->route('rider.register')->with('error', 'Session expired. Please start registration again.');
        }

        $rider = $user->rider ?: $user->rider()->create(['status' => 'pending']);

        $rules = [];
        if ($request->hasAny(['vehicle_type', 'driving_license_no', 'aadhaar_no'])) {
            $rules = [
                'vehicle_type' => 'required|in:bike,scooter,cycle',
                'vehicle_number' => 'nullable|string|max:20',
                'driving_license_no' => 'required|string|max:20|unique:riders,driving_license_no,' . $rider->id,
                'aadhaar_no' => 'required|numeric|digits:12|unique:riders,aadhaar_no,' . $rider->id,
                'dl_photo_front' => $rider->dl_photo_front ? 'nullable|file|mimes:jpeg,png,jpg,pdf|max:2048' : 'required|file|mimes:jpeg,png,jpg,pdf|max:2048',
                'dl_photo_back' => $rider->dl_photo_back ? 'nullable|file|mimes:jpeg,png,jpg,pdf|max:2048' : 'required|file|mimes:jpeg,png,jpg,pdf|max:2048',
                'aadhaar_photo_front' => $rider->aadhaar_photo_front ? 'nullable|file|mimes:jpeg,png,jpg,pdf|max:2048' : 'required|file|mimes:jpeg,png,jpg,pdf|max:2048',
                'aadhaar_photo_back' => $rider->aadhaar_photo_back ? 'nullable|file|mimes:jpeg,png,jpg,pdf|max:2048' : 'required|file|mimes:jpeg,png,jpg,pdf|max:2048',
            ];
        } elseif ($request->hasAny(['address', 'pincode'])) {
            $rules = [
                'address' => 'required|string|min:5|max:255',
                'city' => 'required|string|min:2|max:100',
                'state' => 'required|string|min:2|max:100',
                'pincode' => 'required|string|size:6|regex:/^[1-9][0-9]{5}$/',
            ];
        }

        $data = $request->validate($rules);

        $fileFields = ['dl_photo_front', 'dl_photo_back', 'aadhaar_photo_front', 'aadhaar_photo_back'];
        $updateData = array_diff_key($data, array_flip($fileFields));

        $rider->update($updateData);

        // Store and update documents to ImageKit
        foreach ($fileFields as $doc) {
            if ($request->hasFile($doc)) {
                $docFile = $request->file($doc);
                $originalName = pathinfo($docFile->getClientOriginalName(), PATHINFO_FILENAME);
                $fileName = Str::slug($originalName) . '-' . time() . '-' . $doc . '.' . $docFile->getClientOriginalExtension();
                $uploadResult = app(ImageKitService::class)->upload($docFile, $fileName, '/riders/documents');
                if ($uploadResult && isset($uploadResult->url)) {
                    $rider->update([$doc => $uploadResult->url]);
                }
            }
        }

        // Step - 4: Finalize registration if all steps are successfully filled
        if ($rider->getCurrentStep() === 4) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('rider.login')->with('success', 'Registration successful! Your rider account is pending admin approval. You can log in once approved.');
        }

        return redirect()->route('rider.register');
    }

    public function login()
    {
        return inertia('auth/Rider/Login');
    }

    public function loginSave(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|min:6',
        ]);

        $user = User::where('email', $data['email'])->first();
        if (!$user) {
            throw ValidationException::withMessages(['email' => 'This email is not registered with us.']);
        }

        if (!Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['password' => 'The password you entered is incorrect.']);
        }

        Auth::attempt($data);
        $user = Auth::user();

        if ($user && $user->role === 'rider') {
            $rider = $user->rider;

            // If profile is incomplete, let them stay logged in but redirect them to finish registration!
            if (!$rider || $rider->getCurrentStep() < 4) {
                return redirect()->route('rider.register');
            }

            if ($rider->status !== 'approved') {
                Auth::logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                $messages = [
                    'pending' => 'Your rider account is pending approval from the admin.',
                    'suspended' => 'Your rider account has been suspended. Please contact admin support.'
                ];

                return redirect()->back()->with('error', $messages[$rider->status] ?? 'Your rider account status is: ' . $rider->status);
            }

            return redirect()->route('rider.dashboard');
        }

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->back()->with('error', 'Only riders are allowed to access this portal.');
    }

    public function logout(Request $request)
    {
        $rider = Auth::user()?->rider;
        if ($rider) {
            $hasActiveOrders = Order::where('rider_id', $rider->id)
                ->whereIn('rider_status', ['accepted', 'picking_up', 'on_the_way'])
                ->exists();

            if ($hasActiveOrders) {
                return back()->with('error', 'Cannot logout while you have active delivery tasks in progress.');
            }

            $rider->update(['is_online' => false]);
            // Broadcast to admin
            broadcast(new RiderOnlineStatusChanged($rider))->toOthers();
        }

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('rider.login');
    }

    // Toggle online/offline status
    public function toggleOnline()
    {
        $rider = Auth::user()->rider;

        if (!$rider || $rider->status !== 'approved') {
            return back()->with('error', 'Only approved riders can go online.');
        }

        // Check if trying to go offline and has active orders
        if ($rider->is_online) {
            $hasActiveOrders = Order::where('rider_id', $rider->id)
                ->whereIn('rider_status', ['accepted', 'picking_up', 'on_the_way'])
                ->exists();

            if ($hasActiveOrders) {
                return back()->with('error', 'Cannot go offline while you have active delivery tasks in progress.');
            }
        }

        $rider->update(['is_online' => !$rider->is_online]);

        // Broadcast to admin
        broadcast(new RiderOnlineStatusChanged($rider))->toOthers();

        $status = $rider->is_online ? 'Online' : 'Offline';
        return back()->with('success', "You are now {$status}.");
    }

    public function profile()
    {
        $user = Auth::user();
        $rider = $user ? $user->rider : null;

        if (!$rider) {
            abort(403, 'Unauthorized access.');
        }

        return inertia('Rider/Profile', [
            'rider' => $rider,
            'user'  => $user,
        ]);
    }

    // Rider updates their own profile
    public function updateProfile(Request $request)
    {
        $user  = Auth::user();
        $rider = $user ? $user->rider : null;

        if (!$rider) {
            abort(403, 'Unauthorized access.');
        }

        app(RiderProfileService::class)->update($request, $user, $rider);

        return back()->with('success', 'Profile updated successfully!');
    }
}
