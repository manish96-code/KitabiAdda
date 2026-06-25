<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Carbon\Carbon;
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

        $cartBookIds = [];
        $cartBookVariantIds = [];
        $cartCount = 0;
        $wishlistBookIds = [];
        $wishlistCount = 0;
        $defaultAddress = null;
        $rider = null;

        if ($user) {
            // Only customer role has cart, wishlist, and addresses
            if ($user->role === 'customer') {
                $cart = $user->cart;
                if ($cart) {
                    $cartItems = $cart->items()->get();
                    $cartBookIds = $cartItems->pluck('book_id')->unique()->toArray();
                    $cartBookVariantIds = $cartItems->pluck('book_variant_id')->toArray();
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
            $cartBookVariantIds = array_keys($guestCart);
            $cartBookIds = \App\Models\BookVariant::whereIn('id', $cartBookVariantIds)->pluck('book_id')->unique()->toArray();
            $cartCount = count($guestCart);

            $wishlistBookIds = $request->session()->get('guest_wishlist', []);
            $wishlistCount = count($wishlistBookIds);
        }

        return [
            ...parent::share($request),
            'appName' => config('app.name', 'KitabiAdda'),
            'settings' => [
                'combo_discount' => (float) Setting::get('combo_discount', 10.00),
                'global_discount' => (function () {
                    $globalDiscount = (float) Setting::get('global_discount', 0.00);
                    $startsAt = Setting::get('global_discount_starts_at');
                    $expiresAt = Setting::get('global_discount_expires_at');

                    $isDiscountActive = $globalDiscount > 0;
                    if ($isDiscountActive && $startsAt) {
                        $isDiscountActive = now()->gte(Carbon::parse($startsAt));
                    }
                    if ($isDiscountActive && $expiresAt) {
                        $isDiscountActive = now()->lte(Carbon::parse($expiresAt));
                    }

                    return $isDiscountActive ? $globalDiscount : 0.00;
                })(),
                'global_discount_name' => (function () {
                    $globalDiscount = (float) Setting::get('global_discount', 0.00);
                    $startsAt = Setting::get('global_discount_starts_at');
                    $expiresAt = Setting::get('global_discount_expires_at');

                    $isDiscountActive = $globalDiscount > 0;
                    if ($isDiscountActive && $startsAt) {
                        $isDiscountActive = now()->gte(Carbon::parse($startsAt));
                    }
                    if ($isDiscountActive && $expiresAt) {
                        $isDiscountActive = now()->lte(Carbon::parse($expiresAt));
                    }

                    return $isDiscountActive ? Setting::get('global_discount_name') : null;
                })(),
            ],
            'auth' => [
                'user' => $user,
                'rider' => $rider,
                'default_address' => $defaultAddress,
                'wishlist_book_ids' => $wishlistBookIds,
                'wishlist_count' => $wishlistCount,
                'cart_book_ids' => $cartBookIds,
                'cart_book_variant_ids' => $cartBookVariantIds,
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
