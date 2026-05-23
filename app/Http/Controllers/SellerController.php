<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Seller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SellerController extends Controller
{
    public function register()
    {
        return inertia('auth/Seller/Register');
    }

    public function registerSave(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|min:3|max:25|regex:/^[a-zA-Z\s]+$/',
            'email' => 'required|email|unique:users,email',
            'phone' => 'required|numeric|unique:users,mobile|regex:/^[6-9][0-9]{9}$/',
            'password' => 'required|min:6|max:16',
            'shop_name' => 'required|string|min:3|max:50',
            'gst_number' => 'required|string|size:15|unique:sellers,gst_number',
            'gst_photo' => 'required|file|mimes:jpeg,png,jpg,pdf|max:2048',
            'address' => 'required|string|min:5|max:255',
            'city' => 'required|string|min:2|max:100',
            'state' => 'required|string|min:2|max:100',
            'pincode' => 'required|string|size:6|regex:/^[1-9][0-9]{5}$/',
        ]);

        $gstPhotoPath = null;
        if ($request->hasFile('gst_photo')) {
            $gstPhotoPath = $request->file('gst_photo')->store('sellers/gst', 'public');
        }

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'mobile' => $data['phone'],
            'password' => $data['password'],
            'role' => 'seller',
        ]);

        Seller::create([
            'user_id' => $user->id,
            'shop_name' => $data['shop_name'],
            'gst_number' => $data['gst_number'],
            'gst_photo' => $gstPhotoPath,
            'address' => $data['address'],
            'city' => $data['city'],
            'state' => $data['state'],
            'pincode' => $data['pincode'],
            'status' => 'pending',
        ]);

        Auth::login($user);

        return redirect()->route('home');
    }

    public function login()
    {
        return inertia('auth/Seller/Login');
    }

    public function loginSave(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|min:6',
        ]);

        if (Auth::attempt($data)) {
            $user = Auth::user();
            if ($user->role === 'seller') {
                return redirect()->route('home');
            }
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            return redirect()->back()->with('error', 'Only sellers are allowed to access this portal.');
        }

        return redirect()->back()->with('error', 'Invalid credentials');
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('home');
    }
}
