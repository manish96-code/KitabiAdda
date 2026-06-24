<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Coupon;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class CartController extends Controller
{
    private function checkRole()
    {
        if (auth()->check() && auth()->user()->role !== 'customer') {
            abort(403, 'Only customers can access the shopping cart.');
        }
    }

    // display cart page
    public function index()
    {
        $this->checkRole();
        $user = auth()->user();

        $cartItems = [];
        $subtotal = 0;
        $mrpTotal = 0;

        if ($user) {
            // Retrieve cart, or create empty one if not exists
            $cart = $user->cart ?: $user->cart()->create();

            // Load items with books, category, and images relationships
            $cart->load(['items.book.category', 'items.book.images', 'items.book.author']);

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
        } else {
            // Guest session-based cart
            $guestCart = session()->get('guest_cart', []);
            $books = Book::forCustomer()
                ->whereIn('id', array_keys($guestCart))
                ->with(['category', 'images', 'author'])
                ->get();

            foreach ($books as $book) {
                $qty = $guestCart[$book->id];
                if ($qty > $book->stock) {
                    $qty = $book->stock;
                    $guestCart[$book->id] = $qty;
                }
                if ($qty > 0) {
                    $cartItems[] = [
                        'book' => $book,
                        'quantity' => $qty,
                    ];
                    $subtotal += $book->selling_price * $qty;
                    $mrpTotal += ($book->mrp ?? $book->selling_price) * $qty;
                }
            }
            session()->put('guest_cart', $guestCart);
        }

        // Get all book IDs currently in the cart
        $cartBookIds = [];
        if ($user) {
            foreach ($cart->items as $item) {
                if ($item->book) {
                    $cartBookIds[] = (int) $item->book_id;
                }
            }
        } else {
            foreach ($cartItems as $item) {
                $cartBookIds[] = (int) $item['book']->id;
            }
        }

        // Calculate Frequently Bought Together Combo Discount
        $comboDiscount = 0;
        if (session()->has('combo_book_ids')) {
            $comboBookIds = array_map('intval', session()->get('combo_book_ids', []));
            $diff = array_diff($comboBookIds, $cartBookIds);
            if (empty($diff) && count($comboBookIds) > 1) {
                $comboSum = 0;
                if ($user) {
                    foreach ($cart->items as $item) {
                        if ($item->book && in_array($item->book_id, $comboBookIds)) {
                            $comboSum += $item->book->selling_price;
                        }
                    }
                } else {
                    $books = Book::forCustomer()->whereIn('id', $comboBookIds)->get();
                    foreach ($books as $book) {
                        $comboSum += $book->selling_price;
                    }
                }
                $comboDiscountPercent = (float) Setting::get('combo_discount', 10.00);
                $comboDiscount = (float) round($comboSum * ($comboDiscountPercent / 100));
            } else if (!empty($diff)) {
                session()->forget('combo_book_ids');
            }
        }

        // Validate applied coupon and calculate discount on backend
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

        $globalOfferDiscountTotal = 0;
        foreach ($cartItems as $item) {
            $book = $item['book'];
            $qty = $item['quantity'];
            $originalSellingPrice = (float) $book->getRawOriginal('selling_price');
            $discountedSellingPrice = $book->selling_price;
            $globalOfferDiscountTotal += max(0.00, $originalSellingPrice - $discountedSellingPrice) * $qty;
        }
        $globalOfferName = $globalOfferDiscountTotal > 0 ? Setting::get('global_discount_name') : null;

        $shipping = (round($subtotal) >= 499 || $subtotal === 0) ? 0 : 50;
        $finalTotal = max(0, $subtotal - $couponDiscount - $comboDiscount + $shipping);

        if ($user) {
            $wishlist = $user->wishlistedBooks()
                ->forCustomer()
                ->with(['category', 'images', 'author'])
                ->get();
        } else {
            $guestWishlist = session()->get('guest_wishlist', []);
            $wishlist = Book::forCustomer()
                ->whereIn('id', $guestWishlist)
                ->with(['category', 'images', 'author'])
                ->get();
        }

        return Inertia::render('Customer/Cart', [
            'cart' => $cartItems,
            'coupon' => $coupon,
            'summary' => [
                'subtotal' => $subtotal,
                'mrpTotal' => $mrpTotal,
                'discount' => $mrpTotal - $subtotal,
                'couponDiscount' => $couponDiscount,
                'comboDiscount' => $comboDiscount,
                'globalOfferDiscount' => $globalOfferDiscountTotal,
                'globalOfferName' => $globalOfferName,
                'shipping' => $shipping,
                'total' => $finalTotal,
            ],
            'wishlist' => $wishlist
        ]);
    }

    // add book to cart
    public function add(Request $request, $bookId)
    {
        $this->checkRole();
        $book = Book::forCustomer()->findOrFail($bookId);
        $user = auth()->user();

        // Determine current quantity in cart
        $currentQuantity = 0;
        if ($user) {
            $cart = $user->cart ?: $user->cart()->create();
            $cartItem = $cart->items()->where('book_id', $book->id)->first();
            $currentQuantity = $cartItem ? $cartItem->quantity : 0;
        } else {
            $guestCart = session()->get('guest_cart', []);
            $currentQuantity = $guestCart[$book->id] ?? 0;
        }

        // Validate stock
        if ($currentQuantity > 0) {
            if ($book->stock <= $currentQuantity) {
                return redirect()->back()->with('error', "Cannot add more. Only {$book->stock} copies are in stock.");
            }
            if ($currentQuantity >= 5) {
                return redirect()->back()->with('error', 'You can only add up to 5 copies of a book.');
            }
            $newQuantity = $currentQuantity + 1;
        } else {
            if ($book->stock < 1) {
                return redirect()->back()->with('error', 'This book is out of stock.');
            }
            $newQuantity = 1;
        }

        // Save quantity
        if ($user) {
            $cart = $user->cart ?: $user->cart()->create();
            $cart->items()->updateOrCreate(
                ['book_id' => $book->id],
                ['quantity' => $newQuantity]
            );
        } else {
            $guestCart = session()->get('guest_cart', []);
            $guestCart[$book->id] = $newQuantity;
            session()->put('guest_cart', $guestCart);
        }

        return redirect()->back()->with('success', 'Book added to cart');
    }

    // remove book from cart
    public function remove(Request $request, $bookId)
    {
        $this->checkRole();
        $user = auth()->user();

        if ($user) {
            $cart = $user->cart;
            if ($cart) {
                $cart->items()->where('book_id', $bookId)->delete();
            }
        } else {
            // Guest session-based cart
            $guestCart = session()->get('guest_cart', []);
            if (isset($guestCart[$bookId])) {
                unset($guestCart[$bookId]);
                session()->put('guest_cart', $guestCart);
            }
        }

        return redirect()->back()->with('success', 'Book removed from cart');
    }

    // update book quantity in cart
    public function update(Request $request, $bookId)
    {
        $this->checkRole();
        $request->validate([
            'quantity' => 'required|integer|min:1|max:5',
        ]);

        $book = Book::forCustomer()->findOrFail($bookId);
        $quantity = (int) $request->input('quantity');

        // Check max per-item limit
        if ($quantity > 5) {
            return redirect()->back()->with('error', 'You can only purchase up to 5 copies of a single book.');
        }

        // Check stock
        if ($book->stock < $quantity) {
            return redirect()->back()->with('error', "Only {$book->stock} copies are available.");
        }

        $user = auth()->user();

        if ($user) {
            $cart = $user->cart ?: $user->cart()->create();

            $cartItem = $cart->items()->where('book_id', $bookId)->first();
            if ($cartItem) {
                $cartItem->update(['quantity' => $quantity]);
            }
        } else {
            // Guest session-based cart
            $guestCart = session()->get('guest_cart', []);
            $guestCart[$bookId] = $quantity;
            session()->put('guest_cart', $guestCart);
        }

        return redirect()->back()->with('success', 'Cart updated successfully');
    }

    // apply coupon
    public function applyCoupon(Request $request)
    {
        $this->checkRole();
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
        if ($user) {
            $alreadyUsed = Order::where('user_id', $user->id)
                ->where('coupon_code', $coupon->coupon_code)
                ->where('status', '!=', 'cancelled')
                ->exists();
            if ($alreadyUsed) {
                throw ValidationException::withMessages([
                    'coupon_code' => 'You have already used this coupon code.',
                ]);
            }
        }

        $subtotal = 0;

        if ($user) {
            $cart = $user->cart ?: $user->cart()->create();
            $subtotal = $cart->getSubtotal();
        } else {
            $guestCart = session()->get('guest_cart', []);
            $books = Book::forCustomer()->whereIn('id', array_keys($guestCart))->get();
            foreach ($books as $book) {
                $qty = $guestCart[$book->id];
                $subtotal += $book->selling_price * $qty;
            }
        }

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
        $this->checkRole();
        session()->forget('coupon');
        return redirect()->back()->with('success', 'Coupon removed successfully');
    }

    // add multiple books to cart (combo buy)
    public function addMultiple(Request $request)
    {
        $this->checkRole();
        $request->validate([
            'book_ids' => 'required|array',
            'book_ids.*' => 'required|integer|exists:books,id',
        ]);

        $bookIds = $request->input('book_ids');
        $user = auth()->user();

        foreach ($bookIds as $bookId) {
            $book = Book::forCustomer()->find($bookId);
            if (!$book || $book->stock < 1) {
                continue;
            }

            if ($user) {
                $cart = $user->cart ?: $user->cart()->create();
                $cartItem = $cart->items()->where('book_id', $book->id)->first();
                $currentQuantity = $cartItem ? $cartItem->quantity : 0;

                if ($currentQuantity < 5 && $currentQuantity < $book->stock) {
                    $cart->items()->updateOrCreate(
                        ['book_id' => $book->id],
                        ['quantity' => $currentQuantity + 1]
                    );
                }
            } else {
                $guestCart = session()->get('guest_cart', []);
                $currentQuantity = $guestCart[$book->id] ?? 0;

                if ($currentQuantity < 5 && $currentQuantity < $book->stock) {
                    $guestCart[$book->id] = $currentQuantity + 1;
                    session()->put('guest_cart', $guestCart);
                }
            }
        }

        session()->put('combo_book_ids', $bookIds);

        return redirect()->route('customer.checkout')->with('success', 'Combo added to cart!');
    }
}
