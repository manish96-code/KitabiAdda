<?php

namespace App\Http\Controllers;

use App\Models\Book;
use Illuminate\Http\Request;
use Inertia\Inertia;

class WishlistController extends Controller
{
    private function checkRole()
    {
        if (auth()->check() && auth()->user()->role !== 'customer') {
            abort(403, 'Only customers can access the wishlist.');
        }
    }

    // display wishlist items
    public function index(Request $request)
    {
        $this->checkRole();
        $user = $request->user();

        if ($user) {
            $wishlist = $user->wishlistedBooks()
                ->forCustomer()
                ->with(['category', 'images'])
                ->get();
        } else {
            $guestWishlist = session()->get('guest_wishlist', []);
            $wishlist = Book::forCustomer()
                ->whereIn('id', $guestWishlist)
                ->with(['category', 'images'])
                ->get();
        }

        return Inertia::render('Customer/Wishlist', [
            'wishlist' => $wishlist,
            'recommendedBooks' => Book::forCustomer()
                ->with(['category', 'images'])
                ->inRandomOrder()
                ->take(10)
                ->get(),
        ]);
    }

    // toggle book in wishlist
    public function toggle(Book $book)
    {
        $this->checkRole();
        $user = auth()->user();

        if ($user) {
            $result = $user->wishlistedBooks()->toggle($book->id);
            $isAdded = count($result['attached']) > 0;
            $message = $isAdded
                ? 'Added to your wishlist!'
                : 'Removed from your wishlist.';
        } else {
            $guestWishlist = session()->get('guest_wishlist', []);
            if (in_array($book->id, $guestWishlist)) {
                $guestWishlist = array_values(array_diff($guestWishlist, [$book->id]));
                $isAdded = false;
                $message = 'Removed from your wishlist.';
            } else {
                $guestWishlist[] = $book->id;
                $isAdded = true;
                $message = 'Added to your wishlist!';
            }
            session()->put('guest_wishlist', $guestWishlist);
        }

        return back()->with('success', $message);
    }
}
