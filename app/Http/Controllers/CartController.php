<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Coupon;
use App\Models\Cart;
use App\Models\CartItem;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class CartController extends Controller
{
    // display cart page
    public function index()
    {
        $user = auth()->user();
        
        // Retrieve cart, or create empty one if not exists
        $cart = $user->cart ?: $user->cart()->create();

        // Load items with books, category, and images relationships
        $cart->load(['items.book.category', 'items.book.images']);

        $cartItems = [];
        $subtotal = $cart->getSubtotal();
        $mrpTotal = $cart->getMrpTotal();

        foreach ($cart->items as $item) {
            if ($item->book) {
                $cartItems[] = [
                    'book' => $item->book,
                    'quantity' => $item->quantity,
                ];
            }
        }

        // Validate applied coupon and calculate discount on backend (from session)
        $coupon = session()->get('coupon');
        $couponDiscount = 0;
        if ($coupon) {
            $couponModel = Coupon::find($coupon['id']);
            if ($couponModel && $couponModel->isValid() && $subtotal >= $couponModel->min_order_amount) {
                $couponDiscount = (float) $couponModel->calculateDiscount($subtotal);
            } else {
                session()->forget('coupon');
                $coupon = null;
            }
        }

        $shipping = ($subtotal > 500 || $subtotal === 0) ? 0 : 49;
        $finalTotal = max(0, $subtotal - $couponDiscount + $shipping);

        return Inertia::render('Customer/Cart', [
            'cart' => $cartItems,
            'coupon' => $coupon,
            'summary' => [
                'subtotal' => $subtotal,
                'mrpTotal' => $mrpTotal,
                'discount' => $mrpTotal - $subtotal,
                'couponDiscount' => $couponDiscount,
                'shipping' => $shipping,
                'total' => $finalTotal,
            ]
        ]);
    }

    // add book to cart
    public function add(Request $request, $bookId)
    {
        $book = Book::findOrFail($bookId);
        $user = auth()->user();
        
        $cart = $user->cart ?: $user->cart()->create();
        
        // Find existing item in cart
        $cartItem = $cart->items()->where('book_id', $book->id)->first();

        if ($cartItem) {
            if ($book->stock <= $cartItem->quantity) {
                return redirect()->back()->with('error', "Cannot add more. Only {$book->stock} copies are in stock.");
            }
            $cartItem->increment('quantity');
        } else {
            if ($book->stock < 1) {
                return redirect()->back()->with('error', 'This book is out of stock.');
            }
            $cart->items()->create([
                'book_id' => $book->id,
                'quantity' => 1
            ]);
        }

        return redirect()->back()->with('success', 'Book added to cart');
    }

    // remove book from cart
    public function remove(Request $request, $bookId)
    {
        $user = auth()->user();
        $cart = $user->cart;

        if ($cart) {
            $cart->items()->where('book_id', $bookId)->delete();
        }

        return redirect()->back()->with('success', 'Book removed from cart');
    }

    // update book quantity in cart
    public function update(Request $request, $bookId)
    {
        $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $book = Book::findOrFail($bookId);
        $quantity = (int) $request->input('quantity');

        // Check stock
        if ($book->stock < $quantity) {
            return redirect()->back()->with('error', "Only {$book->stock} copies are available.");
        }

        $user = auth()->user();
        $cart = $user->cart ?: $user->cart()->create();

        $cartItem = $cart->items()->where('book_id', $bookId)->first();
        if ($cartItem) {
            $cartItem->update(['quantity' => $quantity]);
        }

        return redirect()->back()->with('success', 'Cart updated successfully');
    }

    // apply coupon
    public function applyCoupon(Request $request)
    {
        $request->validate([
            'coupon_code' => 'required|string',
        ]);

        $code = strtoupper($request->input('coupon_code'));
        $coupon = Coupon::where('coupon_code', $code)->first();

        if (!$coupon || !$coupon->isValid()) {
            throw ValidationException::withMessages([
                'coupon_code' => 'Invalid or expired coupon code.',
            ]);
        }

        $user = auth()->user();
        $cart = $user->cart ?: $user->cart()->create();
        
        $subtotal = $cart->getSubtotal();

        if ($subtotal < $coupon->min_order_amount) {
            throw ValidationException::withMessages([
                'coupon_code' => "Minimum order amount of ₹" . round($coupon->min_order_amount) . " is required for this coupon.",
            ]);
        }

        // Put coupon in session
        session()->put('coupon', [
            'id' => $coupon->id,
            'code' => $coupon->coupon_code,
            'type' => $coupon->type,
            'value' => $coupon->value,
            'min_order_amount' => $coupon->min_order_amount,
            'max_discount_amount' => $coupon->max_discount_amount,
        ]);

        return redirect()->back()->with('success', 'Coupon applied successfully');
    }

    // remove coupon
    public function removeCoupon()
    {
        session()->forget('coupon');
        return redirect()->back()->with('success', 'Coupon removed successfully');
    }
}
