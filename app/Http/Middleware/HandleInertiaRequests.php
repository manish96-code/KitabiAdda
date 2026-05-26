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
        return [
            ...parent::share($request),
            'appName' => config('app.name', 'KitabiAdda'),
            'auth' => [
                'user' => $request->user(),
                'wishlist_book_ids' => $request->user() ? $request->user()->wishlistedBooks()->pluck('books.id')->toArray() : [],
                'wishlist_count' => $request->user() ? $request->user()->wishlistedBooks()->count() : 0,
                'cart_book_ids' => array_column($request->session()->get('cart', []), 'book_id'),
                'cart_count' => count($request->session()->get('cart', [])),
            ],
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'book_id' => $request->session()->get('book_id'),
            ],
        ];
    }
}
