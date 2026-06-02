<?php

namespace App\Http\Middleware;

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
        if ($request->user()) {
            $cart = $request->user()->cart;
            if ($cart) {
                $cartItems = $cart->items()->pluck('book_id')->toArray();
                $cartBookIds = $cartItems;
                $cartCount = count($cartItems);
            }
        }

        return [
            ...parent::share($request),
            'appName' => config('app.name', 'KitabiAdda'),
            'auth' => [
                'user' => $request->user(),
                'rider' => $request->user()?->rider,
                'default_address' => $request->user() ? ($request->user()->addresses()->where('is_default', true)->first() ?? $request->user()->addresses()->first()) : null,
                'wishlist_book_ids' => $request->user() ? $request->user()->wishlistedBooks()->pluck('books.id')->toArray() : [],
                'wishlist_count' => $request->user() ? $request->user()->wishlistedBooks()->count() : 0,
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
