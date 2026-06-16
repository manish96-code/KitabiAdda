<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Coupon;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\User;
use App\Notifications\NewOrderNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Inertia\Inertia;
use App\Services\PaymentService;

class CheckoutController extends Controller
{
    public function index()
    {
        $user = auth()->user();

        // Retrieve cart
        $cart = $user->cart;
        if (!$cart || $cart->items()->count() === 0) {
            return redirect()->route('customer.cart.index')->with('error', 'Your cart is empty.');
        }

        $cart->load(['items.book.category', 'items.book.images', 'items.combo.books.category', 'items.combo.books.images']);

        $cartItems = [];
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

        // Validate applied coupon
        $coupon = session()->get('coupon');
        $couponDiscount = 0;
        if ($coupon) {
            $couponModel = Coupon::find($coupon['id']);
            $alreadyUsed = Order::where('user_id', $user->id)
                ->where('coupon_code', $coupon['code'])
                ->where('status', '!=', 'cancelled')
                ->exists();
            if ($couponModel && $couponModel->isValid() && $subtotal >= $couponModel->min_order_amount && !$alreadyUsed) {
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
            'razorpay_key' => config('services.razorpay.key'),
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
            'payment_method' => 'required|in:cod,online',
            'razorpay_payment_id' => 'required_if:payment_method,online|string|nullable',
            'notes' => 'nullable|string|max:500',
        ]);

        $user = auth()->user();
        $cart = $user->cart;

        if (!$cart || $cart->items()->count() === 0) {
            return redirect()->route('customer.cart.index')->with('error', 'Your cart is empty.');
        }

        $cart->load(['items.book.images', 'items.book.category', 'items.combo.books.images', 'items.combo.books.category']);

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
            $alreadyUsed = Order::where('user_id', $user->id)
                ->where('coupon_code', $coupon['code'])
                ->where('status', '!=', 'cancelled')
                ->exists();
            if ($alreadyUsed) {
                session()->forget('coupon');
                return redirect()->back()->with('error', 'You have already used this coupon code.');
            }
            if ($couponModel && $couponModel->isValid() && $subtotal >= $couponModel->min_order_amount) {
                $couponDiscount = (float) $couponModel->calculateDiscount($subtotal);
                $couponCode = $coupon['code'];
            }
        }

        $shipping = ($subtotal > 500 || $subtotal === 0) ? 0 : 49;
        $total = max(0, $subtotal - $couponDiscount + $shipping);

        // Check stock for all items
        foreach ($cart->items as $item) {
            if ($item->book) {
                if ($item->book->stock < $item->quantity) {
                    return redirect()->back()->with('error', "Insufficient stock for \"{$item->book->title}\". Please update your cart.");
                }
            } elseif ($item->combo) {
                foreach ($item->combo->books as $book) {
                    if ($book->stock < $item->quantity) {
                        return redirect()->back()->with('error', "Insufficient stock for \"{$book->title}\" in combo \"{$item->combo->title}\". Please update your cart.");
                    }
                }
            } else {
                return redirect()->back()->with('error', 'One or more items in your cart are no longer available.');
            }
        }

        // If payment method is online, verify the payment directly with Razorpay
        if ($request->payment_method === 'online') {
            try {
                $paymentService = new PaymentService();
                $paymentService->verifyRazorpayPayment($request->razorpay_payment_id, $total);
            } catch (\Exception $e) {
                return redirect()->back()->with('error', 'Payment verification failed: ' . $e->getMessage());
            }
        }

        // Create order in a transaction
        $order = DB::transaction(function () use ($user, $cart, $address, $subtotal, $mrpTotal, $couponDiscount, $couponCode, $shipping, $total, $request) {
            $order = Order::create([
                'order_number' => Order::generateOrderNumber(),
                'user_id' => $user->id,
                'shipping_address' => [
                    'receiver_name' => $address->receiver_name,
                    'receiver_phone' => $address->receiver_phone,
                    'address_line_1' => $address->address_line_1,
                    'address_line_2' => $address->address_line_2,
                    'city' => $address->city,
                    'state' => $address->state,
                    'pincode' => $address->pincode,
                    'type' => $address->type,
                ],
                'subtotal' => $subtotal,
                'discount' => $mrpTotal - $subtotal,
                'coupon_discount' => $couponDiscount,
                'coupon_code' => $couponCode,
                'shipping' => $shipping,
                'total' => $total,
                'status' => 'confirmed', // Confirmed immediately for both!
            ]);

            // Create Payment record
            Payment::create([
                'order_id' => $order->id,
                'user_id' => $user->id,
                'payment_method' => $request->payment_method,
                'transaction_id' => $request->payment_method === 'online' ? $request->razorpay_payment_id : null,
                'amount' => $total,
                'payment_status' => $request->payment_method === 'online' ? 'success' : 'pending',
            ]);

            // Create order items and decrease stock
            foreach ($cart->items as $item) {
                if ($item->book) {
                    // Get cover image or first image path
                    $coverImage = null;
                    if ($item->book->images && $item->book->images->count() > 0) {
                        $coverImage = $item->book->images->where('is_cover', true)->first()?->image_path ?? $item->book->images->first()?->image_path;
                    }
                    if (!$coverImage) {
                        $coverImage = $item->book->image_path;
                    }

                    $itemSubtotal = $item->book->selling_price * $item->quantity;

                    $adminCommissionPercent = (float) \App\Models\Setting::get('admin_commission', 30.00);
                    $adminCommissionAmount = $itemSubtotal * ($adminCommissionPercent / 100);
                    $sellerEarning = $itemSubtotal - $adminCommissionAmount;

                    OrderItem::create([
                        'order_id' => $order->id,
                        'book_id' => $item->book->id,
                        'combo_id' => null,
                        'title' => $item->book->title,
                        'author' => $item->book->author,
                        'mrp' => $item->book->mrp ?? $item->book->selling_price,
                        'selling_price' => $item->book->selling_price,
                        'quantity' => $item->quantity,
                        'total_price' => $itemSubtotal,
                        'admin_commission_percent' => $adminCommissionPercent,
                        'admin_commission_amount' => $adminCommissionAmount,
                        'seller_earning' => $sellerEarning,
                        'book_details' => [
                            'isbn_10' => $item->book->isbn_10,
                            'isbn_13' => $item->book->isbn_13,
                            'publisher' => $item->book->publisher,
                            'edition' => $item->book->edition,
                            'language' => $item->book->language,
                            'condition' => $item->book->condition,
                            'pages' => $item->book->pages,
                            'publication_year' => $item->book->publication_year,
                            'description' => $item->book->description,
                            'weight' => $item->book->weight,
                            'length' => $item->book->length,
                            'breadth' => $item->book->breadth,
                            'height' => $item->book->height,
                            'category_name' => $item->book->category?->name,
                            'cover_image' => $coverImage,
                        ],
                    ]);

                    // Decrease stock
                    $item->book->decrement('stock', $item->quantity);
                } elseif ($item->combo) {
                    $itemSubtotal = $item->combo->price * $item->quantity;

                    $adminCommissionPercent = (float) \App\Models\Setting::get('admin_commission', 30.00);
                    $adminCommissionAmount = $itemSubtotal * ($adminCommissionPercent / 100);
                    $sellerEarning = $itemSubtotal - $adminCommissionAmount;

                    $comboMrp = $item->combo->books->sum(function ($b) {
                        return $b->mrp ?? $b->selling_price;
                    });

                    // Build book details array containing details for all books in the combo
                    $comboBooksDetails = [];
                    foreach ($item->combo->books as $b) {
                        $cImg = null;
                        if ($b->images && $b->images->count() > 0) {
                            $cImg = $b->images->where('is_cover', true)->first()?->image_path ?? $b->images->first()?->image_path;
                        }
                        if (!$cImg) {
                            $cImg = $b->image_path;
                        }

                        $comboBooksDetails[] = [
                            'id' => $b->id,
                            'title' => $b->title,
                            'author' => $b->author,
                            'mrp' => $b->mrp ?? $b->selling_price,
                            'selling_price' => $b->selling_price,
                            'cover_image' => $cImg,
                        ];
                    }

                    OrderItem::create([
                        'order_id' => $order->id,
                        'book_id' => null,
                        'combo_id' => $item->combo->id,
                        'title' => $item->combo->title,
                        'author' => 'Multiple Authors',
                        'mrp' => $comboMrp,
                        'selling_price' => $item->combo->price,
                        'quantity' => $item->quantity,
                        'total_price' => $itemSubtotal,
                        'admin_commission_percent' => $adminCommissionPercent,
                        'admin_commission_amount' => $adminCommissionAmount,
                        'seller_earning' => $sellerEarning,
                        'book_details' => [
                            'is_combo' => true,
                            'combo_title' => $item->combo->title,
                            'combo_description' => $item->combo->description,
                            'books' => $comboBooksDetails,
                        ],
                    ]);

                    // Decrease stock for each individual book in the combo
                    foreach ($item->combo->books as $b) {
                        $b->decrement('stock', $item->quantity);
                    }
                }
            }

            // If order has a coupon code, increment the coupon's used_count
            if ($couponCode) {
                $couponModel = Coupon::where('coupon_code', $couponCode)->first();
                if ($couponModel) {
                    $couponModel->increment('used_count');
                }
            }

            // Clear cart and coupon immediately for simple flow
            $cart->items()->delete();
            session()->forget('coupon');

            return $order;
        });

        $order->load(['user', 'items.book', 'items.combo']);

        // Notify admins
        $admins = User::where('role', 'admin')->get();
        Notification::send($admins, new NewOrderNotification($order));

        // Notify sellers whose books or combos are in this order
        $sellerIds = $order->items->map(function ($item) {
            return $item->book ? $item->book->seller_id : ($item->combo ? $item->combo->seller_id : null);
        })->unique()->filter();
        $sellers = User::whereIn('id', $sellerIds)->where('role', 'seller')->get();
        Notification::send($sellers, new NewOrderNotification($order));

        return redirect()->route('customer.order.success', $order->id)->with('success', 'Order placed successfully!');
    }

    /**
     * Order success/confirmation page.
     */
    public function orderSuccess($id)
    {
        $user = auth()->user();
        $order = $user->orders()->with(['items.book.images', 'payment'])->findOrFail($id);

        return Inertia::render('Customer/OrderSuccess', [
            'order' => $order,
        ]);
    }
}
