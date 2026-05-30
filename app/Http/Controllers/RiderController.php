<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Rider;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class RiderController extends Controller
{
    public function dashboard()
    {
        $user = Auth::user();
        $rider = $user ? $user->rider : null;

        $orders = [];
        if ($rider) {
            $orders = Order::with(['user', 'payment', 'items'])
                ->where('rider_id', $rider->id)
                ->latest()
                ->get();
        }

        return inertia('Rider/Dashboard', [
            'rider' => $rider,
            'orders' => $orders
        ]);
    }

    // Rider accepts delivery request
    public function acceptOrder($id)
    {
        $rider = Auth::user()->rider;
        $order = Order::where('rider_id', $rider->id)->findOrFail($id);
        
        $order->update([
            'rider_status' => 'accepted'
        ]);

        return back()->with('success', 'Order delivery request accepted successfully!');
    }

    // Rider rejects delivery request
    public function rejectOrder($id)
    {
        $rider = Auth::user()->rider;
        $order = Order::where('rider_id', $rider->id)->findOrFail($id);
        
        $order->update([
            'rider_status' => 'rejected'
        ]);

        return back()->with('success', 'Order delivery request declined.');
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

        // Store and update documents
        foreach ($fileFields as $doc) {
            if ($request->hasFile($doc)) {
                $rider->update([$doc => $request->file($doc)->store('riders/documents', 'public')]);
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
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('rider.login');
    }
}
