<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Combo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SellerComboController extends Controller
{
    /**
     * Display a listing of the combos.
     */
    public function index()
    {
        $sellerId = Auth::id();
        $combos = Combo::where('seller_id', $sellerId)
            ->with(['books.images', 'books.category'])
            ->latest()
            ->paginate(10);

        return inertia('Seller/Combos/Index', [
            'combos' => $combos
        ]);
    }

    /**
     * Show the form for creating a new combo.
     */
    public function create()
    {
        $sellerId = Auth::id();
        $books = Book::where('seller_id', $sellerId)
            ->where('status', 'active')
            ->with('images')
            ->get(['id', 'title', 'author', 'selling_price', 'mrp', 'stock']);

        return inertia('Seller/Combos/Create', [
            'books' => $books
        ]);
    }

    /**
     * Store a newly created combo in storage.
     */
    public function store(Request $request)
    {
        $sellerId = Auth::id();

        $request->validate([
            'title' => 'required|string|min:3|max:100',
            'description' => 'nullable|string|max:1000',
            'price' => 'required|numeric|min:1',
            'book_ids' => 'required|array|min:2|max:3',
            'book_ids.*' => 'required|exists:books,id',
        ]);

        $bookIds = $request->book_ids;

        // Verify that all books belong to the seller and are active
        $books = Book::whereIn('id', $bookIds)
            ->where('seller_id', $sellerId)
            ->get();

        if ($books->count() !== count($bookIds)) {
            throw ValidationException::withMessages([
                'book_ids' => 'One or more selected books are invalid or do not belong to you.',
            ]);
        }

        foreach ($books as $book) {
            if ($book->status !== 'active') {
                throw ValidationException::withMessages([
                    'book_ids' => "Book \"{$book->title}\" must be active to be bundled into a combo.",
                ]);
            }
        }

        // Validate combo price is not higher than the sum of selling prices of constituent books
        $sellingPriceSum = $books->sum('selling_price');
        if ($request->price > $sellingPriceSum) {
            throw ValidationException::withMessages([
                'price' => "Combo price (₹{$request->price}) cannot be higher than the sum of the individual selling prices of the books (₹{$sellingPriceSum}).",
            ]);
        }

        DB::transaction(function () use ($sellerId, $request, $bookIds) {
            $combo = Combo::create([
                'seller_id' => $sellerId,
                'title' => $request->title,
                'description' => $request->description,
                'price' => $request->price,
                'status' => 'active',
            ]);

            $combo->books()->sync($bookIds);
        });

        return redirect()->route('seller.combos.index')->with('success', 'Book combo created successfully!');
    }

    /**
     * Show the form for editing the specified combo.
     */
    public function edit($id)
    {
        $sellerId = Auth::id();
        $combo = Combo::where('id', $id)
            ->where('seller_id', $sellerId)
            ->with('books')
            ->firstOrFail();

        $books = Book::where('seller_id', $sellerId)
            ->where('status', 'active')
            ->with('images')
            ->get(['id', 'title', 'author', 'selling_price', 'mrp', 'stock']);

        return inertia('Seller/Combos/Edit', [
            'combo' => $combo,
            'books' => $books
        ]);
    }

    /**
     * Update the specified combo in storage.
     */
    public function update(Request $request, $id)
    {
        $sellerId = Auth::id();
        $combo = Combo::where('id', $id)
            ->where('seller_id', $sellerId)
            ->firstOrFail();

        $request->validate([
            'title' => 'required|string|min:3|max:100',
            'description' => 'nullable|string|max:1000',
            'price' => 'required|numeric|min:1',
            'book_ids' => 'required|array|min:2|max:3',
            'book_ids.*' => 'required|exists:books,id',
            'status' => 'required|in:active,inactive',
        ]);

        $bookIds = $request->book_ids;

        // Verify that all books belong to the seller and are active
        $books = Book::whereIn('id', $bookIds)
            ->where('seller_id', $sellerId)
            ->get();

        if ($books->count() !== count($bookIds)) {
            throw ValidationException::withMessages([
                'book_ids' => 'One or more selected books are invalid or do not belong to you.',
            ]);
        }

        foreach ($books as $book) {
            if ($book->status !== 'active') {
                throw ValidationException::withMessages([
                    'book_ids' => "Book \"{$book->title}\" must be active to be bundled into a combo.",
                ]);
            }
        }

        // Validate combo price
        $sellingPriceSum = $books->sum('selling_price');
        if ($request->price > $sellingPriceSum) {
            throw ValidationException::withMessages([
                'price' => "Combo price (₹{$request->price}) cannot be higher than the sum of the individual selling prices of the books (₹{$sellingPriceSum}).",
            ]);
        }

        DB::transaction(function () use ($combo, $request, $bookIds) {
            $combo->update([
                'title' => $request->title,
                'description' => $request->description,
                'price' => $request->price,
                'status' => $request->status,
            ]);

            $combo->books()->sync($bookIds);
        });

        return redirect()->route('seller.combos.index')->with('success', 'Book combo updated successfully!');
    }

    /**
     * Remove the specified combo from storage.
     */
    public function destroy($id)
    {
        $sellerId = Auth::id();
        $combo = Combo::where('id', $id)
            ->where('seller_id', $sellerId)
            ->firstOrFail();

        $combo->delete(); // Pivot entries are cascade deleted automatically due to foreign key constraints

        return redirect()->route('seller.combos.index')->with('success', 'Book combo deleted successfully!');
    }
}
