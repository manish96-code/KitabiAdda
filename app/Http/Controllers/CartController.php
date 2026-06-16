<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Coupon;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Order;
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

            // Load items with books and combos relationships
            $cart->load([
                'items.book.category', 
                'items.book.images', 
                'items.combo.books.category', 
                'items.combo.books.images'
            ]);

            $subtotal = $cart->getSubtotal();
            $mrpTotal = $cart->getMrpTotal();

            foreach ($cart->items as $item) {
                if ($item->book) {
                    $cartItems[] = [
                        'type' => 'book',
                        'book' => $item->book,
                        'combo' => null,
                        'quantity' => $item->quantity,
                    ];
                } elseif ($item->combo) {
                    $cartItems[] = [
                        'type' => 'combo',
                        'book' => null,
                        'combo' => $item->combo,
                        'quantity' => $item->quantity,
                    ];
                }
            }
        } else {
            // Guest session-based cart
            $guestCart = session()->get('guest_cart', []);
            $bookIds = [];
            $comboIds = [];
            foreach ($guestCart as $key => $qty) {
                if (str_starts_with($key, 'book_')) {
                    $bookIds[] = (int) substr($key, 5);
                } elseif (str_starts_with($key, 'combo_')) {
                    $comboIds[] = (int) substr($key, 6);
                } else {
                    $bookIds[] = (int) $key;
                }
            }

            $books = Book::forCustomer()
                ->whereIn('id', $bookIds)
                ->with(['category', 'images'])
                ->get()
                ->keyBy('id');

            $combos = \App\Models\Combo::active()
                ->whereIn('id', $comboIds)
                ->with(['books.category', 'books.images'])
                ->get()
                ->keyBy('id');

            foreach ($guestCart as $key => $qty) {
                if (str_starts_with($key, 'book_')) {
                    $id = (int) substr($key, 5);
                    $book = $books->get($id);
                    if ($book) {
                        if ($qty > $book->stock) {
                            $qty = $book->stock;
                            $guestCart[$key] = $qty;
                        }
                        if ($qty > 0) {
                            $cartItems[] = [
                                'type' => 'book',
                                'book' => $book,
                                'combo' => null,
                                'quantity' => $qty,
                            ];
                            $subtotal += $book->selling_price * $qty;
                            $mrpTotal += ($book->mrp ?? $book->selling_price) * $qty;
                        }
                    }
                } elseif (str_starts_with($key, 'combo_')) {
                    $id = (int) substr($key, 6);
                    $combo = $combos->get($id);
                    if ($combo) {
                        $comboStock = $combo->getStock();
                        if ($qty > $comboStock) {
                            $qty = $comboStock;
                            $guestCart[$key] = $qty;
                        }
                        if ($qty > 0) {
                            $cartItems[] = [
                                'type' => 'combo',
                                'book' => null,
                                'combo' => $combo,
                                'quantity' => $qty,
                            ];
                            $subtotal += $combo->price * $qty;
                            $comboMrp = $combo->books->sum(function ($b) {
                                return $b->mrp ?? $b->selling_price;
                            });
                            $mrpTotal += $comboMrp * $qty;
                        }
                    }
                } else {
                    // Legacy key format
                    $id = (int) $key;
                    $book = $books->get($id);
                    if ($book) {
                        if ($qty > $book->stock) {
                            $qty = $book->stock;
                            $guestCart[$key] = $qty;
                        }
                        if ($qty > 0) {
                            $cartItems[] = [
                                'type' => 'book',
                                'book' => $book,
                                'combo' => null,
                                'quantity' => $qty,
                            ];
                            $subtotal += $book->selling_price * $qty;
                            $mrpTotal += ($book->mrp ?? $book->selling_price) * $qty;
                        }
                    }
                }
            }
            session()->put('guest_cart', $guestCart);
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
            foreach ($guestCart as $key => $qty) {
                if (str_starts_with($key, 'book_')) {
                    $book = Book::find((int) substr($key, 5));
                    if ($book) {
                        $subtotal += $book->selling_price * $qty;
                    }
                } elseif (str_starts_with($key, 'combo_')) {
                    $combo = \App\Models\Combo::find((int) substr($key, 6));
                    if ($combo) {
                        $subtotal += $combo->price * $qty;
                    }
                } else {
                    $book = Book::find((int) $key);
                    if ($book) {
                        $subtotal += $book->selling_price * $qty;
                    }
                }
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

    // add combo to cart
    public function addCombo(Request $request, $comboId)
    {
        $this->checkRole();
        $combo = \App\Models\Combo::active()->findOrFail($comboId);
        $user = auth()->user();

        // Determine current quantity in cart
        $currentQuantity = 0;
        if ($user) {
            $cart = $user->cart ?: $user->cart()->create();
            $cartItem = $cart->items()->where('combo_id', $combo->id)->first();
            $currentQuantity = $cartItem ? $cartItem->quantity : 0;
        } else {
            $guestCart = session()->get('guest_cart', []);
            $currentQuantity = $guestCart["combo_{$combo->id}"] ?? 0;
        }

        $comboStock = $combo->getStock();

        // Validate stock
        if ($currentQuantity > 0) {
            if ($comboStock <= $currentQuantity) {
                return redirect()->back()->with('error', "Cannot add more. Only {$comboStock} bundles are in stock.");
            }
            if ($currentQuantity >= 5) {
                return redirect()->back()->with('error', 'You can only add up to 5 bundles of a combo.');
            }
            $newQuantity = $currentQuantity + 1;
        } else {
            if ($comboStock < 1) {
                return redirect()->back()->with('error', 'This combo is out of stock.');
            }
            $newQuantity = 1;
        }

        // Save quantity
        if ($user) {
            $cart = $user->cart ?: $user->cart()->create();
            $cart->items()->updateOrCreate(
                ['combo_id' => $combo->id],
                ['quantity' => $newQuantity]
            );
        } else {
            $guestCart = session()->get('guest_cart', []);
            $guestCart["combo_{$combo->id}"] = $newQuantity;
            session()->put('guest_cart', $guestCart);
        }

        return redirect()->back()->with('success', 'Combo added to cart');
    }

    // remove combo from cart
    public function removeCombo(Request $request, $comboId)
    {
        $this->checkRole();
        $user = auth()->user();

        if ($user) {
            $cart = $user->cart;
            if ($cart) {
                $cart->items()->where('combo_id', $comboId)->delete();
            }
        } else {
            $guestCart = session()->get('guest_cart', []);
            if (isset($guestCart["combo_{$comboId}"])) {
                unset($guestCart["combo_{$comboId}"]);
                session()->put('guest_cart', $guestCart);
            }
        }

        return redirect()->back()->with('success', 'Combo removed from cart');
    }

    // update combo quantity in cart
    public function updateCombo(Request $request, $comboId)
    {
        $this->checkRole();
        $request->validate([
            'quantity' => 'required|integer|min:1|max:5',
        ]);

        $combo = \App\Models\Combo::active()->findOrFail($comboId);
        $quantity = (int) $request->input('quantity');

        if ($quantity > 5) {
            return redirect()->back()->with('error', 'You can only purchase up to 5 bundles of a combo.');
        }

        $comboStock = $combo->getStock();
        if ($comboStock < $quantity) {
            return redirect()->back()->with('error', "Only {$comboStock} bundles are available.");
        }

        $user = auth()->user();

        if ($user) {
            $cart = $user->cart ?: $user->cart()->create();
            $cartItem = $cart->items()->where('combo_id', $comboId)->first();
            if ($cartItem) {
                $cartItem->update(['quantity' => $quantity]);
            }
        } else {
            $guestCart = session()->get('guest_cart', []);
            $guestCart["combo_{$comboId}"] = $quantity;
            session()->put('guest_cart', $guestCart);
        }

        return redirect()->back()->with('success', 'Cart updated successfully');
    }
}
