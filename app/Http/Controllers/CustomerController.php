<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CustomerController extends Controller
{
    public function register(){
        return inertia('auth/Customer/Register');
    }

    public function registerSave(Request $request){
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
        ]);

        Auth::login($user);

        return redirect()->route('home');
    }

    public function login(){
        return inertia('auth/Customer/Login');
    }

    public function loginSave(Request $request){
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|min:6',
        ]);

        if (Auth::attempt($data)) {
            $user = Auth::user();
            if ($user->role === 'customer') {
                return redirect()->route('home');
            }
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            return redirect()->back()->with('error', 'Sellers must use the Seller Portal to sign in.');
        }
        return redirect()->back()->with('error', 'Invalid credentials');
    }

    public function logout(Request $request){
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('home');
    }

    public function showBook($id)
    {
        $book = Book::where('status', 'active')
            ->with(['images', 'category', 'seller.seller'])
            ->findOrFail($id);

        return inertia('Customer/BookDetail', [
            'book' => $book
        ]);
    }
}
