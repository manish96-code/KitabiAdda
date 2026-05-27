<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Coupon;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class CheckoutController extends Controller
{
    /**
     * Display checkout page with cart items, addresses, and order summary.
     */
    public function index()
    {
        $user = auth()->user();

        // Retrieve cart
        $cart = $user->cart;
        if (!$cart || $cart->items()->count() === 0) {
            return redirect()->route('customer.cart.index')->with('error', 'Your cart is empty.');
        }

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

        // Validate applied coupon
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

        // Get user addresses
        $addresses = $user->addresses()->latest()->get();

        return Inertia::render('Customer/Checkout', [
            'cart' => $cartItems,
            'coupon' => $coupon,
            'addresses' => $addresses,
            'summary' => [
                'subtotal' => $subtotal,
                'mrpTotal' => $mrpTotal,
                'discount' => $mrpTotal - $subtotal,
                'couponDiscount' => $couponDiscount,
                'shipping' => $shipping,
                'total' => $finalTotal,
            ],
        ]);
    }

    /**
     * Place order from checkout.
     */
    public function placeOrder(Request $request)
    {
        $request->validate([
            'address_id' => 'required|exists:addresses,id',
            'payment_method' => 'required|in:cod',
            'notes' => 'nullable|string|max:500',
        ]);

        $user = auth()->user();
        $cart = $user->cart;

        if (!$cart || $cart->items()->count() === 0) {
            return redirect()->route('customer.cart.index')->with('error', 'Your cart is empty.');
        }

        $cart->load(['items.book']);

        // Verify the address belongs to this user
        $address = $user->addresses()->findOrFail($request->address_id);

        // Calculate totals server-side
        $subtotal = $cart->getSubtotal();
        $mrpTotal = $cart->getMrpTotal();

        $coupon = session()->get('coupon');
        $couponDiscount = 0;
        $couponCode = null;
        if ($coupon) {
            $couponModel = Coupon::find($coupon['id']);
            if ($couponModel && $couponModel->isValid() && $subtotal >= $couponModel->min_order_amount) {
                $couponDiscount = (float) $couponModel->calculateDiscount($subtotal);
                $couponCode = $coupon['code'];
            }
        }

        $shipping = ($subtotal > 500 || $subtotal === 0) ? 0 : 49;
        $total = max(0, $subtotal - $couponDiscount + $shipping);

        // Check stock for all items
        foreach ($cart->items as $item) {
            if (!$item->book || $item->book->stock < $item->quantity) {
                $bookTitle = $item->book ? $item->book->title : 'Unknown book';
                return redirect()->back()->with('error', "Insufficient stock for \"{$bookTitle}\". Please update your cart.");
            }
        }

        // Create order in a transaction
        $order = DB::transaction(function () use ($user, $cart, $address, $subtotal, $mrpTotal, $couponDiscount, $couponCode, $shipping, $total, $request) {
            $order = Order::create([
                'order_number' => Order::generateOrderNumber(),
                'user_id' => $user->id,
                'receiver_name' => $address->receiver_name,
                'receiver_phone' => $address->receiver_phone,
                'address_line_1' => $address->address_line_1,
                'address_line_2' => $address->address_line_2,
                'city' => $address->city,
                'state' => $address->state,
                'pincode' => $address->pincode,
                'subtotal' => $subtotal,
                'discount' => $mrpTotal - $subtotal,
                'coupon_discount' => $couponDiscount,
                'coupon_code' => $couponCode,
                'shipping' => $shipping,
                'total' => $total,
                'payment_method' => $request->payment_method,
                'payment_status' => 'pending',
                'status' => 'confirmed',
                'notes' => $request->notes,
            ]);

            // Create order items and decrease stock
            foreach ($cart->items as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'book_id' => $item->book->id,
                    'title' => $item->book->title,
                    'author' => $item->book->author,
                    'mrp' => $item->book->mrp ?? $item->book->selling_price,
                    'selling_price' => $item->book->selling_price,
                    'quantity' => $item->quantity,
                ]);

                // Decrease stock
                $item->book->decrement('stock', $item->quantity);
            }

            // Clear cart
            $cart->items()->delete();

            // Clear coupon
            session()->forget('coupon');

            return $order;
        });

        return redirect()->route('customer.order.success', $order->id)->with('success', 'Order placed successfully!');
    }

    /**
     * Order success/confirmation page.
     */
    public function orderSuccess($id)
    {
        $user = auth()->user();
        $order = $user->orders()->with('items.book.images')->findOrFail($id);

        return Inertia::render('Customer/OrderSuccess', [
            'order' => $order,
        ]);
    }
}
