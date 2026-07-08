<?php

namespace App\Http\Controllers;

use App\Events\OrderRemovedFromRider;
use App\Models\Address;
use App\Models\Book;
use App\Models\BookVariant;
use App\Models\OrderItem;
use App\Models\Coupon;
use App\Models\Rider;
use App\Models\RiderAssignment;
use App\Models\User;
use App\Models\BookReview;
use App\Models\RiderReview;
use App\Models\Order;
use App\Notifications\RegistrationOtpNotification;
use App\Notifications\RiderOrderReassignedNotification;
use App\Notifications\UserRegisteredNotification;
use App\Notifications\WelcomeNotification;
use App\Services\CustomerProfileService;
use App\Services\RewardCoinService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CustomerController extends Controller
{
    public function __construct(protected RewardCoinService $rewardCoinService)
    {
    }
    public function register()
    {
        return inertia('auth/Customer/Register');
    }

    /**
     * Validate registration data and send OTP email for verification.
     */
    public function registerSave(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|min:3|max:25|regex:/^[a-zA-Z\s]+$/',
            'email' => 'required|email|unique:users,email',
            'phone' => 'required|numeric|unique:users,mobile|regex:/^[6-9][0-9]{9}$/',
            'password' => 'required|min:6|max:16',
            'password_confirmation' => 'required|same:password',
        ], [
            'password_confirmation.same' => 'Passwords do not match.',
            'password_confirmation.required' => 'Confirm password is required.',
        ]);

        $otp = (string) mt_rand(100000, 999999);

        // Store pending registration data with OTP
        DB::table('email_verification_tokens')->where('email', $data['email'])->delete();
        DB::table('email_verification_tokens')->insert([
            'email' => $data['email'],
            'token' => $otp,
            'data' => json_encode([
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'],
                'password' => $data['password'],
            ]),
            'created_at' => now(),
        ]);

        // Send OTP email using an on-demand notification
        $notifiable = new User(['email' => $data['email']]);
        $notifiable->notify(new RegistrationOtpNotification($otp));
        Log::info("Registration OTP for {$data['email']}: {$otp}");

        session(['registration_email' => $data['email']]);

        return response()->json([
            'status' => 'otp_sent',
            'message' => 'A verification OTP has been sent to your email address.',
        ]);
    }

    /**
     * Verify OTP and complete the registration.
     */
    public function verifyRegistrationOtp(Request $request): JsonResponse
    {
        $request->validate([
            'email' => 'required|email',
            'otp' => 'required|string|size:6',
        ]);

        if ($request->email !== session('registration_email')) {
            throw ValidationException::withMessages([
                'otp' => 'Security check failed. Please try registering again.',
            ]);
        }

        $tokenRecord = DB::table('email_verification_tokens')
            ->where('email', $request->email)
            ->first();

        if (! $tokenRecord) {
            throw ValidationException::withMessages([
                'otp' => 'Invalid OTP or verification session expired.',
            ]);
        }

        // Check if OTP is expired (15 minutes limit)
        if (now()->diffInMinutes($tokenRecord->created_at) > 15) {
            DB::table('email_verification_tokens')->where('email', $request->email)->delete();
            throw ValidationException::withMessages([
                'otp' => 'OTP has expired. Please request a new one.',
            ]);
        }

        // Verify OTP
        if ($request->otp !== $tokenRecord->token) {
            throw ValidationException::withMessages([
                'otp' => 'Invalid OTP. Please check and try again.',
            ]);
        }

        // OTP verified — create the user account
        $pendingData = json_decode($tokenRecord->data, true);

        // Re-check uniqueness before creating (in case another registration happened)
        if (User::where('email', $pendingData['email'])->exists()) {
            DB::table('email_verification_tokens')->where('email', $request->email)->delete();
            throw ValidationException::withMessages([
                'otp' => 'This email has already been registered. Please login instead.',
            ]);
        }

        $user = User::create([
            'name' => $pendingData['name'],
            'email' => $pendingData['email'],
            'mobile' => $pendingData['phone'],
            'password' => $pendingData['password'],
        ]);

        // Cleanup
        DB::table('email_verification_tokens')->where('email', $request->email)->delete();
        session()->forget('registration_email');

        // Award signup bonus
        $this->rewardCoinService->awardSignupBonus($user);

        // Send welcome email
        $user->notify(new WelcomeNotification('customer'));

        // Notify admins
        $admins = User::where('role', 'admin')->get();
        Notification::send($admins, new UserRegisteredNotification($user, 'customer'));

        Auth::login($user);

        $this->mergeSessionDataToUser($user);

        return response()->json([
            'status' => 'success',
            'redirect' => route('home'),
        ]);
    }

    /**
     * Resend registration OTP email.
     */
    public function resendRegistrationOtp(Request $request): JsonResponse
    {
        $request->validate([
            'email' => 'required|email',
        ]);

        if ($request->email !== session('registration_email')) {
            throw ValidationException::withMessages([
                'email' => 'Security check failed. Please try registering again.',
            ]);
        }

        $tokenRecord = DB::table('email_verification_tokens')
            ->where('email', $request->email)
            ->first();

        if (! $tokenRecord) {
            throw ValidationException::withMessages([
                'email' => 'No pending registration found. Please register again.',
            ]);
        }

        $otp = (string) mt_rand(100000, 999999);

        DB::table('email_verification_tokens')
            ->where('email', $request->email)
            ->update([
                'token' => $otp,
                'created_at' => now(),
            ]);

        $notifiable = new User(['email' => $request->email]);
        $notifiable->notify(new RegistrationOtpNotification($otp));
        Log::info("Registration OTP resent for {$request->email}: {$otp}");

        return response()->json([
            'status' => 'otp_sent',
            'message' => 'A new OTP has been sent to your email address.',
        ]);
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home');
    }

    public function showBook($id)
    {
        if (str_contains($id, '-')) {
            $id = explode('-', $id)[0];
        }

        $book = Book::forCustomer()
            ->with(['images', 'category.parent', 'seller.seller', 'author'])
            ->findOrFail($id);

        $relatedBooks = collect();
        if ($book->category_id) {
            $relatedBooks = Book::forCustomer()
                ->with(['images', 'author'])
                ->where('category_id', $book->category_id)
                ->where('id', '!=', $book->id)
                ->inRandomOrder()
                ->limit(10)
                ->get();
        }

        $categoryPath = [];
        $currentCategory = $book->category;
        while ($currentCategory) {
            $categoryPath[] = [
                'id' => $currentCategory->id,
                'name' => $currentCategory->name,
                'slug' => $currentCategory->slug,
            ];
            $currentCategory = $currentCategory->parent;
        }
        $categoryPath = array_reverse($categoryPath);

        $reviews = BookReview::where('book_id', $book->id)
            ->with('user:id,name,profile_image')
            ->latest()
            ->get();

        $canReview = false;
        if (Auth::check()) {
            $userId = Auth::id();
            $hasPurchased = Order::where('user_id', $userId)
                ->where('status', 'delivered')
                ->whereHas('items', function ($q) use ($book) {
                    $q->where('book_id', $book->id);
                })
                ->exists();

            $hasReviewed = BookReview::where('user_id', $userId)
                ->where('book_id', $book->id)
                ->exists();

            $canReview = $hasPurchased && !$hasReviewed;
        }

        return inertia('Customer/BookDetail', [
            'book' => $book,
            'relatedBooks' => $relatedBooks,
            'categoryPath' => $categoryPath,
            'reviews' => $reviews,
            'canReview' => $canReview,
        ]);
    }

    // customer profile
    public function profile()
    {
        $user = Auth::user();
        $addresses = $user->addresses()->latest()->get();

        // Load coin transactions and calculate on_the_way sum
        $coinTransactions = $user->coinTransactions()->take(30)->get();
        $onTheWayCoins = (int) $user->coinTransactions()
            ->where('status', 'on_the_way')
            ->sum('amount');

        return inertia('Customer/Profile', [
            'auth_user' => $user,
            'addresses' => $addresses,
            'coin_transactions' => $coinTransactions,
            'on_the_way_coins' => $onTheWayCoins,
        ]);
    }

    // update profile details
    public function updateProfile(Request $request)
    {
        $user = Auth::user();

        app(CustomerProfileService::class)->update($request, $user, handleImage: true);

        return back()->with('success', 'Profile updated successfully!');
    }

    // store shipping address
    public function storeAddress(Request $request)
    {
        $user = Auth::user();

        $data = $request->validate([
            'receiver_name' => 'required|string|min:3|max:50',
            'receiver_phone' => 'required|numeric|regex:/^[6-9][0-9]{9}$/',
            'address_line_1' => 'required|string|min:5|max:255',
            'address_line_2' => 'nullable|string|max:255',
            'city' => 'required|string|min:2|max:100',
            'state' => 'required|string|min:2|max:100',
            'pincode' => 'required|string|size:6|regex:/^[1-9][0-9]{5}$/',
            'type' => 'required|in:home,work,other',
            'is_default' => 'required|boolean',
        ]);

        if ($data['is_default']) {
            $user->addresses()->update(['is_default' => false]);
        } else {
            if ($user->addresses()->count() === 0) {
                $data['is_default'] = true;
            }
        }

        $user->addresses()->create($data);

        return back()->with('success', 'Address added successfully!');
    }

    // update address details
    public function updateAddress(Request $request, $id)
    {
        $user = Auth::user();
        $address = $user->addresses()->findOrFail($id);

        $data = $request->validate([
            'receiver_name' => 'required|string|min:3|max:50',
            'receiver_phone' => 'required|numeric|regex:/^[6-9][0-9]{9}$/',
            'address_line_1' => 'required|string|min:5|max:255',
            'address_line_2' => 'nullable|string|max:255',
            'city' => 'required|string|min:2|max:100',
            'state' => 'required|string|min:2|max:100',
            'pincode' => 'required|string|size:6|regex:/^[1-9][0-9]{5}$/',
            'type' => 'required|in:home,work,other',
            'is_default' => 'required|boolean',
        ]);

        if ($data['is_default']) {
            $user->addresses()->where('id', '!=', $address->id)->update(['is_default' => false]);
        } else {
            if ($address->is_default && $user->addresses()->count() > 1) {
                $anotherAddress = $user->addresses()->where('id', '!=', $address->id)->first();
                if ($anotherAddress) {
                    $anotherAddress->update(['is_default' => true]);
                }
            } elseif ($user->addresses()->count() === 1) {
                $data['is_default'] = true;
            }
        }

        $address->update($data);

        return back()->with('success', 'Address updated successfully!');
    }

    // delete address
    public function deleteAddress($id)
    {
        $user = Auth::user();
        $address = $user->addresses()->findOrFail($id);

        $wasDefault = $address->is_default;
        $address->delete();

        if ($wasDefault) {
            $latestAddress = $user->addresses()->latest()->first();
            if ($latestAddress) {
                $latestAddress->update(['is_default' => true]);
            }
        }

        return back()->with('success', 'Address deleted successfully!');
    }

    // set default address
    public function setDefaultAddress($id)
    {
        $user = Auth::user();
        $address = $user->addresses()->findOrFail($id);

        $user->addresses()->update(['is_default' => false]);
        $address->update(['is_default' => true]);

        return back()->with('success', 'Default address updated!');
    }

    // get customer orders list
    public function orders()
    {
        $user = Auth::user();
        $orders = $user->orders()->with(['items.book.images', 'payment'])->latest()->get();

        return inertia('Customer/Orders', [
            'orders' => $orders,
        ]);
    }

    // get customer order details
    public function orderDetails($id)
    {
        $user = Auth::user();
        $order = $user->orders()->with([
            'items.book.images', 
            'payment', 
            'rider.user', 
            'assignments', 
            'statusLogs.performer', 
            'returnRequests.items', 
            'returnRequests.pickup.rider.user', 
            'returnRequests.refund'
        ])->findOrFail($id);

        // Fetch book reviews by the user for books in this order
        $orderReviews = BookReview::where('user_id', $user->id)
            ->whereIn('book_id', $order->items->pluck('book_id'))
            ->get()
            ->keyBy('book_id');

        // Fetch rider review for this order
        $riderReview = RiderReview::where('user_id', $user->id)
            ->where('order_id', $order->id)
            ->first();

        $returnPeriodDays = (int) \App\Models\Setting::get('return_period_days', 7);

        return inertia('Customer/OrderDetail', [
            'order' => $order,
            'reviewedBookIds' => $orderReviews->keys()->toArray(),
            'orderReviews' => $orderReviews,
            'riderReview' => $riderReview,
            'returnPeriodDays' => $returnPeriodDays,
        ]);
    }

    // get customer order invoice
    public function orderInvoice($id)
    {
        $user = Auth::user();
        $order = $user->orders()->with(['items.book.images', 'payment'])->findOrFail($id);

        return inertia('Customer/OrderInvoicePage', [
            'order' => $order,
        ]);
    }

    // cancel an order
    public function cancelOrder($id)
    {
        $user = Auth::user();
        $order = $user->orders()->with('items')->findOrFail($id);

        $cancellableStatuses = ['pending', 'confirmed'];

        if (! in_array($order->status, $cancellableStatuses)) {
            return back()->with('error', 'This order cannot be cancelled anymore. It is already being processed or shipped.');
        }

        $oldRiderId = $order->rider_id;

        $order->update([
            'status' => 'cancelled',
            'rider_id' => null,
            'rider_status' => null,
            'delivery_otp' => null,
            'delivery_otp_expires_at' => null,
        ]);

        // If order has a coupon code, decrement the coupon's used_count
        if ($order->coupon_code) {
            $couponModel = Coupon::where('coupon_code', $order->coupon_code)->first();
            if ($couponModel) {
                $couponModel->decrement('used_count');
            }
        }

        // Reset item-level pickup timestamps
        $order->items()->update(['picked_up_at' => null]);

        // Reclaim order-earned coins & refund redeemed coins
        $this->rewardCoinService->cancelOrderCoins($order);
        $this->rewardCoinService->refundRedeemedCoins($order);

        // Log the cancellation event in assignments if a rider was assigned
        if ($oldRiderId) {
            RiderAssignment::create([
                'rider_id' => $oldRiderId,
                'order_id' => $order->id,
                'action' => 'cancelled',
                'performed_by' => Auth::id(),
            ]);

            // Notify and broadcast to the rider
            $rider = Rider::with('user')->find($oldRiderId);
            if ($rider) {
                $msgText = "Order #{$order->order_number} has been cancelled by the customer.";
                if ($rider->user) {
                    $rider->user->notify(new RiderOrderReassignedNotification($order, $msgText));
                }
                broadcast(new OrderRemovedFromRider($order, $oldRiderId, $msgText))->toOthers();
            }
        }

        return back()->with('success', 'Your order has been cancelled successfully.');
    }

    private function mergeSessionDataToUser(User $user)
    {
        // 1. Wishlist merge
        $guestWishlist = session()->get('guest_wishlist', []);
        if (! empty($guestWishlist)) {
            $user->wishlistedBooks()->syncWithoutDetaching($guestWishlist);
            session()->forget('guest_wishlist');
        }

        // 2. Cart merge
        $guestCart = session()->get('guest_cart', []);
        if (! empty($guestCart)) {
            $cart = $user->cart ?: $user->cart()->create();
            foreach ($guestCart as $variantId => $qty) {
                $variant = BookVariant::find($variantId);
                if ($variant) {
                    $maxStock = $variant->isDigital() ? 5 : $variant->stock;
                    if ($variant->isDigital() || $variant->stock > 0) {
                        $cartItem = $cart->items()->where('book_variant_id', $variantId)->first();
                        if ($cartItem) {
                            $newQty = min(5, $variant->isDigital() ? ($cartItem->quantity + $qty) : min($maxStock, $cartItem->quantity + $qty));
                            $cartItem->update(['quantity' => $newQty]);
                        } else {
                            $newQty = min(5, $variant->isDigital() ? $qty : min($maxStock, $qty));
                            $cart->items()->create([
                                'book_id' => $variant->book_id,
                                'book_variant_id' => $variantId,
                                'quantity' => $newQty,
                            ]);
                        }
                    }
                }
            }
            session()->forget('guest_cart');
        }
    }

    // securely download a purchased digital book.
    public function downloadDigitalBook($orderItemId)
    {
        $user = Auth::user();
        if (!$user) {
            abort(401, 'Please log in first.');
        }

        $orderItem = OrderItem::where('id', $orderItemId)
            ->whereHas('order', function ($q) use ($user) {
                $q->where('user_id', $user->id);
            })
            ->firstOrFail();

        $variant = $orderItem->variant;
        if (!$variant || !$variant->isDigital()) {
            abort(400, 'This item is not a digital book.');
        }

        $order = $orderItem->order;
        $payment = $order->payment;
        $isPaid = false;

        if ($payment) {
            if ($payment->payment_method === 'online' && $payment->payment_status === 'success') {
                $isPaid = true;
            } elseif ($payment->payment_method === 'cod' && $order->status === 'delivered') {
                $isPaid = true;
            }
        }

        if (!$isPaid) {
            abort(403, 'This digital book is not paid for yet.');
        }

        if (!$variant->file_path) {
            abort(404, 'Digital file not found for this book format.');
        }

        $extension = pathinfo(parse_url($variant->file_path, PHP_URL_PATH), PATHINFO_EXTENSION) ?: 'pdf';
        $fileName = Str::slug($orderItem->title) . '.' . $extension;

        try {
            return response()->streamDownload(function () use ($variant) {
                $context = stream_context_create([
                    'ssl' => [
                        'verify_peer' => false,
                        'verify_peer_name' => false,
                    ]
                ]);
                echo file_get_contents($variant->file_path, false, $context);
            }, $fileName, [
                'Content-Type' => 'application/octet-stream',
            ]);
        } catch (\Exception $e) {
            return redirect()->away($variant->file_path);
        }
    }

    // Store a review for a purchased book.
    public function storeBookReview(Request $request, $bookId)
    {
        $userId = Auth::id();

        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        // Check if the user has purchased the book and it is delivered
        $hasPurchased = Order::where('user_id', $userId)
            ->where('status', 'delivered')
            ->whereHas('items', function ($q) use ($bookId) {
                $q->where('book_id', $bookId);
            })
            ->exists();

        if (!$hasPurchased) {
            return back()->with('error', 'You can only review books you have purchased.');
        }

        // Check if user has already reviewed the book
        $hasReviewed = BookReview::where('user_id', $userId)
            ->where('book_id', $bookId)
            ->exists();

        if ($hasReviewed) {
            return back()->with('error', 'You have already reviewed this book.');
        }

        BookReview::create([
            'user_id' => $userId,
            'book_id' => $bookId,
            'rating' => $request->rating,
            'comment' => $request->comment,
        ]);

        $this->rewardCoinService->awardReviewCoins(Auth::user(), 'book');

        return back()->with('success', 'Thank you for your review!');
    }

    // Store a review for a rider assigned to a delivered order.
    public function storeRiderReview(Request $request, $orderId)
    {
        $userId = Auth::id();

        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $order = Order::where('id', $orderId)
            ->where('user_id', $userId)
            ->where('status', 'delivered')
            ->firstOrFail();

        if (!$order->rider_id) {
            return back()->with('error', 'No rider was assigned to this order.');
        }

        $hasReviewed = RiderReview::where('order_id', $orderId)
            ->where('user_id', $userId)
            ->exists();

        if ($hasReviewed) {
            return back()->with('error', 'You have already reviewed the rider for this order.');
        }

        RiderReview::create([
            'user_id' => $userId,
            'rider_id' => $order->rider_id,
            'order_id' => $orderId,
            'rating' => $request->rating,
            'comment' => $request->comment,
        ]);

        $this->rewardCoinService->awardReviewCoins(Auth::user(), 'rider');

        return back()->with('success', 'Thank you for rating your delivery partner!');
    }
}
