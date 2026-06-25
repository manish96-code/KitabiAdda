<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\BookVariant;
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

            // Load items with books, category, variants and images relationships
            $cart->load(['items.book.category', 'items.book.images', 'items.book.author', 'items.variant']);

            $subtotal = $cart->getSubtotal();
            $mrpTotal = $cart->getMrpTotal();

            foreach ($cart->items as $item) {
                if ($item->book && $item->variant) {
                    $cartItems[] = [
                        'book' => $item->book,
                        'variant' => $item->variant,
                        'quantity' => $item->quantity,
                    ];
                }
            }
        } else {
            // Guest session-based cart
            $guestCart = session()->get('guest_cart', []);
            $variants = BookVariant::whereIn('id', array_keys($guestCart))
                ->with(['book.category', 'book.images', 'book.author'])
                ->get();

            foreach ($variants as $variant) {
                $book = $variant->book;
                if (!$book) {
                    continue;
                }

                $maxStock = $variant->isDigital() ? 5 : $variant->stock;
                $qty = $guestCart[$variant->id];
                if (!$variant->isDigital() && $qty > $variant->stock) {
                    $qty = $variant->stock;
                    $guestCart[$variant->id] = $qty;
                }
                if ($qty > 5) {
                    $qty = 5;
                    $guestCart[$variant->id] = 5;
                }

                if ($qty > 0) {
                    $cartItems[] = [
                        'book' => $book,
                        'variant' => $variant,
                        'quantity' => $qty,
                    ];
                    $subtotal += $variant->selling_price * $qty;
                    $mrpTotal += ($variant->mrp ?? $variant->selling_price) * $qty;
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
                        if ($item->book && in_array($item->book_id, $comboBookIds) && $item->variant) {
                            $comboSum += $item->variant->selling_price;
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
        $hasPhysicalItem = false;
        foreach ($cartItems as $item) {
            $variant = $item['variant'];
            $qty = $item['quantity'];

            if (!$variant->isDigital()) {
                $hasPhysicalItem = true;
            }

            $originalSellingPrice = (float) $variant->getRawOriginal('selling_price');
            $discountedSellingPrice = $variant->selling_price;
            $globalOfferDiscountTotal += max(0.00, $originalSellingPrice - $discountedSellingPrice) * $qty;
        }
        $globalOfferName = $globalOfferDiscountTotal > 0 ? Setting::get('global_discount_name') : null;

        $shipping = ($subtotal >= 499 || $subtotal === 0 || !$hasPhysicalItem) ? 0 : 50;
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

    // add book variant to cart
    public function add(Request $request, $bookId)
    {
        $this->checkRole();
        $book = Book::forCustomer()->findOrFail($bookId);
        $user = auth()->user();

        $variantId = $request->input('variant_id');
        if (!$variantId) {
            $variant = $book->variants()->where('status', 'active')->first();
            if (!$variant) {
                return redirect()->back()->with('error', 'No active format available for this book.');
            }
            $variantId = $variant->id;
        } else {
            $variant = $book->variants()->findOrFail($variantId);
        }

        // Determine current quantity in cart
        $currentQuantity = 0;
        if ($user) {
            $cart = $user->cart ?: $user->cart()->create();
            $cartItem = $cart->items()->where('book_variant_id', $variantId)->first();
            $currentQuantity = $cartItem ? $cartItem->quantity : 0;
        } else {
            $guestCart = session()->get('guest_cart', []);
            $currentQuantity = $guestCart[$variantId] ?? 0;
        }

        // Validate stock
        $maxStock = $variant->isDigital() ? 5 : $variant->stock;
        if ($currentQuantity > 0) {
            if (!$variant->isDigital() && $variant->stock <= $currentQuantity) {
                return redirect()->back()->with('error', "Cannot add more. Only {$variant->stock} copies are in stock.");
            }
            if ($currentQuantity >= 5) {
                return redirect()->back()->with('error', 'You can only add up to 5 copies of a book format.');
            }
            $newQuantity = $currentQuantity + 1;
        } else {
            if (!$variant->isDigital() && $variant->stock < 1) {
                return redirect()->back()->with('error', 'This book format is out of stock.');
            }
            $newQuantity = 1;
        }

        // Save quantity
        if ($user) {
            $cart = $user->cart ?: $user->cart()->create();
            $cart->items()->updateOrCreate(
                ['book_variant_id' => $variantId],
                [
                    'book_id' => $book->id,
                    'quantity' => $newQuantity
                ]
            );
        } else {
            $guestCart = session()->get('guest_cart', []);
            $guestCart[$variantId] = $newQuantity;
            session()->put('guest_cart', $guestCart);
        }

        return redirect()->back()->with('success', 'Item added to cart');
    }

    // remove book variant from cart
    public function remove(Request $request, $bookId)
    {
        $this->checkRole();
        $user = auth()->user();
        $variantId = $request->input('variant_id');

        if ($user) {
            $cart = $user->cart;
            if ($cart) {
                $query = $cart->items();
                if ($variantId) {
                    $query->where('book_variant_id', $variantId);
                } else {
                    $query->where('book_id', $bookId);
                }
                $query->delete();
            }
        } else {
            $guestCart = session()->get('guest_cart', []);
            if ($variantId) {
                unset($guestCart[$variantId]);
            } else {
                // remove all variants of this book
                $variants = BookVariant::where('book_id', $bookId)->pluck('id')->toArray();
                foreach ($variants as $vId) {
                    unset($guestCart[$vId]);
                }
            }
            session()->put('guest_cart', $guestCart);
        }

        return redirect()->back()->with('success', 'Item removed from cart');
    }

    // update book variant quantity in cart
    public function update(Request $request, $bookId)
    {
        $this->checkRole();
        $request->validate([
            'quantity' => 'required|integer|min:1|max:5',
            'variant_id' => 'required|exists:book_variants,id'
        ]);

        $variantId = $request->input('variant_id');
        $variant = BookVariant::findOrFail($variantId);
        $quantity = (int) $request->input('quantity');

        // Check stock
        if (!$variant->isDigital() && $variant->stock < $quantity) {
            return redirect()->back()->with('error', "Only {$variant->stock} copies are available.");
        }

        $user = auth()->user();

        if ($user) {
            $cart = $user->cart ?: $user->cart()->create();

            $cartItem = $cart->items()->where('book_variant_id', $variantId)->first();
            if ($cartItem) {
                $cartItem->update(['quantity' => $quantity]);
            }
        } else {
            $guestCart = session()->get('guest_cart', []);
            $guestCart[$variantId] = $quantity;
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
            $variants = BookVariant::whereIn('id', array_keys($guestCart))->get();
            foreach ($variants as $variant) {
                $qty = $guestCart[$variant->id];
                $subtotal += $variant->selling_price * $qty;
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
            if (!$book) {
                continue;
            }

            $variant = $book->variants()->where('status', 'active')->first();
            if (!$variant) {
                continue;
            }

            if ($user) {
                $cart = $user->cart ?: $user->cart()->create();
                $cartItem = $cart->items()->where('book_variant_id', $variant->id)->first();
                $currentQuantity = $cartItem ? $cartItem->quantity : 0;

                $maxStock = $variant->isDigital() ? 5 : $variant->stock;
                if ($currentQuantity < 5 && $currentQuantity < $maxStock) {
                    $cart->items()->updateOrCreate(
                        ['book_variant_id' => $variant->id],
                        ['book_id' => $book->id, 'quantity' => $currentQuantity + 1]
                    );
                }
            } else {
                $guestCart = session()->get('guest_cart', []);
                $currentQuantity = $guestCart[$variant->id] ?? 0;

                $maxStock = $variant->isDigital() ? 5 : $variant->stock;
                if ($currentQuantity < 5 && $currentQuantity < $maxStock) {
                    $guestCart[$variant->id] = $currentQuantity + 1;
                    session()->put('guest_cart', $guestCart);
                }
            }
        }

        session()->put('combo_book_ids', $bookIds);

        return redirect()->route('customer.checkout')->with('success', 'Combo added to cart!');
    }
}
