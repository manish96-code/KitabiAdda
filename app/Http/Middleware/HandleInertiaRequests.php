<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $cartBookIds = [];
        $cartCount = 0;
        $wishlistBookIds = [];
        $wishlistCount = 0;
        $rider = null;
        $defaultAddress = null;

        $user = $request->user();

        if ($user) {
            // Only customer role has cart, wishlist, and addresses
            if ($user->role === 'customer') {
                $cart = $user->cart;
                if ($cart) {
                    $cartItems = $cart->items()->pluck('book_id')->toArray();
                    $cartBookIds = $cartItems;
                    $cartCount = count($cartItems);
                }
                $wishlistBookIds = $user->wishlistedBooks()->pluck('books.id')->toArray();
                $wishlistCount = count($wishlistBookIds);

                $defaultAddress = $user->addresses()->where('is_default', true)->first()
                    ?? $user->addresses()->first();
            } elseif ($user->role === 'rider') {
                $rider = $user->rider;
            }
        } else {
            $guestCart = $request->session()->get('guest_cart', []);
            $cartBookIds = array_keys($guestCart);
            $cartCount = count($guestCart);

            $wishlistBookIds = $request->session()->get('guest_wishlist', []);
            $wishlistCount = count($wishlistBookIds);
        }

        return [
            ...parent::share($request),
            'appName' => config('app.name', 'KitabiAdda'),
            'settings' => [
                'combo_discount' => (float) Setting::get('combo_discount', 10.00),
            ],
            'auth' => [
                'user' => $user,
                'rider' => $rider,
                'default_address' => $defaultAddress,
                'wishlist_book_ids' => $wishlistBookIds,
                'wishlist_count' => $wishlistCount,
                'cart_book_ids' => $cartBookIds,
                'cart_count' => $cartCount,
            ],
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'book_id' => $request->session()->get('book_id'),
            ],
        ];
    }
}
