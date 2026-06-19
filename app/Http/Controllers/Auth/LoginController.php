<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class LoginController extends Controller
{
    public function showLoginForm()
    {
        return inertia('auth/Login');
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|min:6',
        ]);

        $user = User::where('email', $data['email'])->first();
        if (!$user) {
            throw ValidationException::withMessages(['email' => 'This email is not registered with us.']);
        }

        // Account status check
        if ($user->account_status === 'inactive') {
            throw ValidationException::withMessages(['email' => 'Your account has been deactivated. Please contact support.']);
        }
        if ($user->account_status === 'suspended') {
            throw ValidationException::withMessages(['email' => 'Your account has been suspended. Please contact admin support.']);
        }

        // Role-specific validation (approvals, suspensions)
        if ($user->role === 'seller') {
            $seller = $user->seller;
            if ($seller && $seller->status !== 'approved') {
                if ($seller->status === 'pending') {
                    throw ValidationException::withMessages(['email' => 'Your seller account is pending approval from the admin.']);
                } elseif ($seller->status === 'rejected') {
                    throw ValidationException::withMessages(['email' => 'Your seller registration has been rejected. Please contact admin support.']);
                }
                throw ValidationException::withMessages(['email' => 'Your seller account status is: ' . $seller->status]);
            }
        } elseif ($user->role === 'rider') {
            $rider = $user->rider;
            if ($rider) {
                // If profile is incomplete, let them stay logged in but redirect them to finish registration
                if ($rider->getCurrentStep() < 4) {
                    // We will allow login and redirect
                } elseif ($rider->status !== 'approved') {
                    if ($rider->status === 'pending') {
                        throw ValidationException::withMessages(['email' => 'Your rider account is pending approval from the admin.']);
                    } elseif ($rider->status === 'rejected') {
                        throw ValidationException::withMessages(['email' => 'Your rider registration has been rejected. Please contact admin support.']);
                    }
                    throw ValidationException::withMessages(['email' => 'Your rider account status is: ' . $rider->status]);
                }
            }
        }

        if (!Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['password' => 'The password you entered is incorrect.']);
        }

        if (Auth::attempt($data, $request->boolean('remember'))) {
            $request->session()->regenerate();
            $user = Auth::user();

            return $this->redirectUserBasedOnRole($user);
        }

        throw ValidationException::withMessages(['email' => 'Invalid credentials']);
    }

    protected function redirectUserBasedOnRole($user)
    {
        if ($user->role === 'admin') {
            return redirect()->route('admin.dashboard')->with('success', 'Welcome to Admin Dashboard!');
        }

        if ($user->role === 'seller') {
            return redirect()->route('seller.dashboard');
        }

        if ($user->role === 'rider') {
            $rider = $user->rider;
            if (!$rider || $rider->getCurrentStep() < 4) {
                return redirect()->route('rider.register');
            }
            return redirect()->route('rider.dashboard');
        }

        // Customer
        if ($user->role === 'customer') {
            $this->mergeSessionDataToUser($user);
            return redirect()->intended(route('home'));
        }

        return redirect()->route('home');
    }

    private function mergeSessionDataToUser(User $user)
    {
        // Wishlist merge
        $guestWishlist = session()->get('guest_wishlist', []);
        if (!empty($guestWishlist)) {
            $user->wishlistedBooks()->syncWithoutDetaching($guestWishlist);
            session()->forget('guest_wishlist');
        }

        // Cart merge
        $guestCart = session()->get('guest_cart', []);
        if (!empty($guestCart)) {
            $cart = $user->cart ?: $user->cart()->create();
            foreach ($guestCart as $bookId => $qty) {
                $book = \App\Models\Book::find($bookId);
                if ($book && $book->stock > 0) {
                    $cartItem = $cart->items()->where('book_id', $bookId)->first();
                    if ($cartItem) {
                        $newQty = min($book->stock, $cartItem->quantity + $qty);
                        $cartItem->update(['quantity' => $newQty]);
                    } else {
                        $newQty = min($book->stock, $qty);
                        $cart->items()->create([
                            'book_id' => $bookId,
                            'quantity' => $newQty
                        ]);
                    }
                }
            }
            session()->forget('guest_cart');
        }
    }
}
