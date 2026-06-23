<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Coupon;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\User;
use App\Notifications\NewOrderNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Inertia\Inertia;
use App\Services\PaymentService;

class CheckoutController extends Controller
{
    public function index(Request $request)
    {
        $user = auth()->user();

        // Retrieve cart
        $cart = $user->cart;
        if (!$cart || $cart->items()->count() === 0) {
            return redirect()->route('customer.cart.index')->with('error', 'Your cart is empty.');
        }

        $cart->load(['items.book.category', 'items.book.images', 'items.book.author']);

        // Detect "Buy Now" flow: only checkout a single book
        $buyNowBookId = $request->query('buy_now_book_id');
        if ($buyNowBookId) {
            session()->put('buy_now_book_id', (int) $buyNowBookId);
        } else {
            session()->forget('buy_now_book_id');
        }

        $activeBuyNowBookId = session()->get('buy_now_book_id');

        $cartItems = [];
        $subtotal = 0;
        $mrpTotal = 0;
        $globalOfferDiscountTotal = 0;
        $cartBookIds = [];

        foreach ($cart->items as $item) {
            if ($item->book) {
                // If buy-now mode, only include that specific book
                if ($activeBuyNowBookId && (int) $item->book_id !== $activeBuyNowBookId) {
                    continue;
                }

                $cartItems[] = [
                    'book' => $item->book,
                    'quantity' => $item->quantity,
                ];
                $subtotal += $item->book->selling_price * $item->quantity;
                $mrp = $item->book->mrp ?? $item->book->selling_price;
                $mrpTotal += $mrp * $item->quantity;
                
                $originalSellingPrice = (float) $item->book->getRawOriginal('selling_price');
                $discountedSellingPrice = $item->book->selling_price;
                $globalOfferDiscountTotal += max(0.00, $originalSellingPrice - $discountedSellingPrice) * $item->quantity;
                
                $cartBookIds[] = (int) $item->book_id;
            }
        }
        $globalOfferName = $globalOfferDiscountTotal > 0 ? Setting::get('global_discount_name') : null;

        // If buy-now book was not found in cart, fall back to full cart
        if ($activeBuyNowBookId && empty($cartItems)) {
            session()->forget('buy_now_book_id');
            return redirect()->route('customer.checkout');
        }

        // Calculate Frequently Bought Together Combo Discount
        $comboDiscount = $activeBuyNowBookId ? 0 : $this->getComboDiscount($cart, $cartBookIds);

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

        $shipping = (round($subtotal) >= 499 || $subtotal === 0) ? 0 : 50;
        $finalTotal = max(0, $subtotal - $couponDiscount - $comboDiscount + $shipping);

        // Get user addresses
        $addresses = $user->addresses()->latest()->get();

        return Inertia::render('Customer/Checkout', [
            'cart' => $cartItems,
            'coupon' => $coupon,
            'addresses' => $addresses,
            'razorpay_key' => config('services.razorpay.key'),
            'isBuyNow' => (bool) $activeBuyNowBookId,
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
        ]);
    }

    // Place order from checkout.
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

        $cart->load(['items.book.images', 'items.book.category', 'items.book.author']);

        // Verify the address belongs to this user
        $address = $user->addresses()->findOrFail($request->address_id);

        // Detect "Buy Now" flow
        $buyNowBookId = session()->get('buy_now_book_id');

        // Filter cart items based on mode
        $orderItems = collect();
        foreach ($cart->items as $item) {
            if ($item->book) {
                if ($buyNowBookId && (int) $item->book_id !== $buyNowBookId) {
                    continue;
                }
                $orderItems->push($item);
            }
        }

        if ($orderItems->isEmpty()) {
            return redirect()->back()->with('error', 'No valid items found for this order.');
        }

        // Calculate totals server-side (for filtered items only)
        $subtotal = 0;
        $mrpTotal = 0;
        $globalOfferDiscountTotal = 0;
        $cartBookIds = [];

        foreach ($orderItems as $item) {
            $subtotal += $item->book->selling_price * $item->quantity;
            $mrp = $item->book->mrp ?? $item->book->selling_price;
            $mrpTotal += $mrp * $item->quantity;
            
            $originalSellingPrice = (float) $item->book->getRawOriginal('selling_price');
            $discountedSellingPrice = $item->book->selling_price;
            $globalOfferDiscountTotal += max(0.00, $originalSellingPrice - $discountedSellingPrice) * $item->quantity;
            
            $cartBookIds[] = (int) $item->book_id;
        }
        $globalOfferName = $globalOfferDiscountTotal > 0 ? Setting::get('global_discount_name') : null;

        // Calculate combo discount (not applicable in buy-now mode)
        $comboDiscount = $buyNowBookId ? 0 : $this->getComboDiscount($cart, $cartBookIds);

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

        $shipping = (round($subtotal) >= 499 || $subtotal === 0) ? 0 : 50;
        $total = max(0, $subtotal - $couponDiscount - $comboDiscount + $shipping);

        // Check stock for order items
        foreach ($orderItems as $item) {
            if (!$item->book) {
                return redirect()->back()->with('error', 'One or more books in your order are no longer available.');
            }
            if ($item->book->stock < $item->quantity) {
                return redirect()->back()->with('error', "Insufficient stock for \"{$item->book->title}\". Please update your cart.");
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
        $order = DB::transaction(function () use ($user, $cart, $address, $orderItems, $subtotal, $mrpTotal, $couponDiscount, $couponCode, $comboDiscount, $shipping, $total, $request, $buyNowBookId, $globalOfferDiscountTotal, $globalOfferName) {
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
                'discount' => ($mrpTotal - $subtotal) + $comboDiscount,
                'coupon_discount' => $couponDiscount,
                'coupon_code' => $couponCode,
                'shipping' => $shipping,
                'total' => $total,
                'status' => 'confirmed',
                'global_offer_discount' => $globalOfferDiscountTotal,
                'global_offer_name' => $globalOfferName,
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
            foreach ($orderItems as $item) {
                // Get cover image or first image path
                $coverImage = null;
                if ($item->book->images && $item->book->images->count() > 0) {
                    $coverImage = $item->book->images->where('is_cover', true)->first()?->image_path ?? $item->book->images->first()?->image_path;
                }
                if (!$coverImage) {
                    $coverImage = $item->book->image_path;
                }

                $originalSellingPrice = (float) $item->book->getRawOriginal('selling_price');
                $originalItemSubtotal = $originalSellingPrice * $item->quantity;

                $itemSubtotal = $item->book->selling_price * $item->quantity;

                $adminCommissionPercent = (float) Setting::get('admin_commission', 30.00);
                $originalAdminCommissionAmount = $originalItemSubtotal * ($adminCommissionPercent / 100);
                
                // Seller is paid based on their original set price
                $sellerEarning = $originalItemSubtotal - $originalAdminCommissionAmount;
                
                // Admin absorbs the global discount, receiving the remainder
                $adminCommissionAmount = $itemSubtotal - $sellerEarning;

                OrderItem::create([
                    'order_id' => $order->id,
                    'book_id' => $item->book->id,
                    'title' => $item->book->title,
                    'author' => $item->book->author->name ?? 'Unknown',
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
            }

            // If order has a coupon code, increment the coupon's used_count
            if ($couponCode) {
                $couponModel = Coupon::where('coupon_code', $couponCode)->first();
                if ($couponModel) {
                    $couponModel->increment('used_count');
                }
            }

            // Clear cart: in buy-now mode, only remove the ordered book; otherwise clear all
            if ($buyNowBookId) {
                $cart->items()->where('book_id', $buyNowBookId)->delete();
            } else {
                $cart->items()->delete();
            }

            session()->forget('coupon');
            session()->forget('combo_book_ids');
            session()->forget('buy_now_book_id');

            return $order;
        });

        $order->load(['user', 'items.book']);

        // Notify admins
        $admins = User::where('role', 'admin')->get();
        Notification::send($admins, new NewOrderNotification($order));

        // Notify sellers whose books are in this order
        $sellerIds = $order->items->pluck('book.seller_id')->unique()->filter();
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

    // Calculate Combo Discount
    private function getComboDiscount(Cart $cart, array $cartBookIds): float
    {
        $comboDiscount = 0;
        if (session()->has('combo_book_ids')) {
            $comboBookIds = array_map('intval', session()->get('combo_book_ids', []));
            $diff = array_diff($comboBookIds, $cartBookIds);
            if (empty($diff) && count($comboBookIds) > 1) {
                $comboSum = 0;
                foreach ($cart->items as $item) {
                    if ($item->book && in_array($item->book_id, $comboBookIds)) {
                        $comboSum += $item->book->selling_price;
                    }
                }
                $comboDiscountPercent = (float) Setting::get('combo_discount', 10.00);
                $comboDiscount = (float) round($comboSum * ($comboDiscountPercent / 100));
            } else if (!empty($diff)) {
                session()->forget('combo_book_ids');
            }
        }
        return $comboDiscount;
    }
}
