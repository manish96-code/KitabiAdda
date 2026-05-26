<?php

namespace App\Http\Controllers;

use App\Models\Book;
use Illuminate\Http\Request;
use Inertia\Inertia;

class WishlistController extends Controller
{
    // display wishlist items
    public function index(Request $request)
    {
        $wishlist = $request->user()
            ->wishlistedBooks()
            ->with(['category', 'images'])
            ->get();

        return Inertia::render('Customer/Wishlist', [
            'wishlist' => $wishlist
        ]);
    }

    // toggle book in wishlist
    public function toggle(Book $book)
    {
        $user = auth()->user();
        $result = $user->wishlistedBooks()->toggle($book->id);
        
        $isAdded = count($result['attached']) > 0;
        $message = $isAdded 
            ? 'Added to your wishlist!' 
            : 'Removed from your wishlist.';

        return back()->with('success', $message);
    }
}
