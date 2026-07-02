<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\User;
use App\Notifications\WelcomeNotification;
use App\Services\RewardCoinService;
use GuzzleHttp\Client;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;

class GoogleAuthController extends Controller
{
    public function redirect()
    {
        return Socialite::driver('google')->redirect();
    }

    public function callback()
    {
        $driver = Socialite::driver('google');

        if (app()->environment('local')) {
            $driver->setHttpClient(new Client(['verify' => false]));
        }

        $googleUser = $driver->stateless()->user();

        $user = User::where('email', $googleUser->email)->first();

        if (! $user) {
            $user = User::create([
                'name' => $googleUser->name,
                'email' => $googleUser->email,
                'password' => bcrypt(Str::random(12)),
            ]);

            // Award signup bonus
            app(RewardCoinService::class)->awardSignupBonus($user);

            // Send welcome email
            $user->notify(new WelcomeNotification('customer'));
        }

        Auth::login($user);

        return $this->redirectUserBasedOnRole($user);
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
            if (! $rider || $rider->getCurrentStep() < 4) {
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
            foreach ($guestCart as $bookId => $qty) {
                $book = Book::find($bookId);
                if ($book && $book->stock > 0) {
                    $cartItem = $cart->items()->where('book_id', $bookId)->first();
                    if ($cartItem) {
                        $newQty = min($book->stock, $cartItem->quantity + $qty);
                        $cartItem->update(['quantity' => $newQty]);
                    } else {
                        $newQty = min($book->stock, $qty);
                        $cart->items()->create([
                            'book_id' => $bookId,
                            'quantity' => $newQty,
                        ]);
                    }
                }
            }
            session()->forget('guest_cart');
        }
    }
}
