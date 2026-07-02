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
use App\Services\RewardCoinService;

class CheckoutController extends Controller
{
    public function __construct(protected RewardCoinService $rewardCoinService)
    {
    }

    public function index(Request $request)
    {
        $user = auth()->user();

        // Retrieve cart
        $cart = $user->cart;
        if (!$cart || $cart->items()->count() === 0) {
            return redirect()->route('customer.cart.index')->with('error', 'Your cart is empty.');
        }

        $cart->load(['items.book.category', 'items.book.images', 'items.book.author', 'items.variant']);

        // Detect "Buy Now" flow: only checkout a single book variant
        if ($request->has('buy_now_book_id')) {
            $buyNowBookId = $request->query('buy_now_book_id');
            $buyNowVariantId = $request->query('buy_now_variant_id');
            session()->put('buy_now_book_id', (int) $buyNowBookId);
            if ($buyNowVariantId) {
                session()->put('buy_now_variant_id', (int) $buyNowVariantId);
            } else {
                session()->forget('buy_now_variant_id');
            }
        } else {
            session()->forget('buy_now_book_id');
            session()->forget('buy_now_variant_id');
        }

        $activeBuyNowBookId = session()->get('buy_now_book_id');
        $activeBuyNowVariantId = session()->get('buy_now_variant_id');

        $cartItems = [];
        $subtotal = 0;
        $mrpTotal = 0;
        $globalOfferDiscountTotal = 0;
        $cartBookIds = [];
        $hasPhysicalItem = false;

        foreach ($cart->items as $item) {
            if ($item->book && $item->variant) {
                // If buy-now mode, only include that specific variant
                if ($activeBuyNowVariantId && (int) $item->book_variant_id !== $activeBuyNowVariantId) {
                    continue;
                } elseif (!$activeBuyNowVariantId && $activeBuyNowBookId && (int) $item->book_id !== $activeBuyNowBookId) {
                    continue;
                }

                if (!$item->variant->isDigital()) {
                    $hasPhysicalItem = true;
                }

                $cartItems[] = [
                    'book' => $item->book,
                    'variant' => $item->variant,
                    'quantity' => $item->quantity,
                ];
                $subtotal += $item->variant->selling_price * $item->quantity;
                $mrp = $item->variant->mrp ?? $item->variant->selling_price;
                $mrpTotal += $mrp * $item->quantity;
                
                $originalSellingPrice = (float) $item->variant->getRawOriginal('selling_price');
                $discountedSellingPrice = $item->variant->selling_price;
                $globalOfferDiscountTotal += max(0.00, $originalSellingPrice - $discountedSellingPrice) * $item->quantity;
                
                $cartBookIds[] = (int) $item->book_id;
            }
        }
        $globalOfferName = $globalOfferDiscountTotal > 0 ? Setting::get('global_discount_name') : null;

        // If buy-now book/variant was not found in cart, fall back to full cart
        if ($activeBuyNowBookId && empty($cartItems)) {
            session()->forget('buy_now_book_id');
            session()->forget('buy_now_variant_id');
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

        $shipping = (round($subtotal) >= 499 || $subtotal === 0 || !$hasPhysicalItem) ? 0 : 50;
        $finalTotal = max(0, $subtotal - $couponDiscount - $comboDiscount + $shipping);

        // Get user addresses
        $addresses = $user->addresses()->latest()->get();

        $redemptionActive = Setting::get('rewards_redemption_status', 'active') === 'active';
        $redemptionRateCoins = (int) Setting::get('coin_redemption_rate_coins', 1);
        $redemptionRateRs = (float) Setting::get('coin_redemption_rate_rs', 1.0);

        return Inertia::render('Customer/Checkout', [
            'cart' => $cartItems,
            'coupon' => $coupon,
            'addresses' => $addresses,
            'razorpay_key' => config('services.razorpay.key'),
            'isBuyNow' => (bool) $activeBuyNowBookId,
            'redemption' => [
                'active' => $redemptionActive,
                'available_coins' => $user->coins ?? 0,
                'rate_coins' => $redemptionRateCoins,
                'rate_rs' => $redemptionRateRs,
            ],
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
            'redeem_coins' => 'nullable|integer|min:0',
        ]);

        $user = auth()->user();
        $cart = $user->cart;

        if (!$cart || $cart->items()->count() === 0) {
            return redirect()->route('customer.cart.index')->with('error', 'Your cart is empty.');
        }

        $cart->load(['items.book.images', 'items.book.category', 'items.book.author', 'items.variant']);

        // Verify the address belongs to this user
        $address = $user->addresses()->findOrFail($request->address_id);

        // Detect "Buy Now" flow
        $buyNowBookId = session()->get('buy_now_book_id');
        $buyNowVariantId = session()->get('buy_now_variant_id');

        // Filter cart items based on mode
        $orderItems = collect();
        $hasDigital = false;
        foreach ($cart->items as $item) {
            if ($item->book && $item->variant) {
                if ($buyNowVariantId && (int) $item->book_variant_id !== $buyNowVariantId) {
                    continue;
                } elseif (!$buyNowVariantId && $buyNowBookId && (int) $item->book_id !== $buyNowBookId) {
                    continue;
                }
                $orderItems->push($item);
                if ($item->variant->isDigital()) {
                    $hasDigital = true;
                }
            }
        }

        if ($orderItems->isEmpty()) {
            return redirect()->back()->with('error', 'No valid items found for this order.');
        }

        if ($hasDigital && $request->payment_method === 'cod') {
            return redirect()->back()->with('error', 'Cash on Delivery (COD) is not available for orders containing E-Books or digital items.');
        }

        // Calculate totals server-side (for filtered items only)
        $subtotal = 0;
        $mrpTotal = 0;
        $globalOfferDiscountTotal = 0;
        $cartBookIds = [];
        $hasPhysicalItem = false;

        foreach ($orderItems as $item) {
            if (!$item->variant->isDigital()) {
                $hasPhysicalItem = true;
            }
            $subtotal += $item->variant->selling_price * $item->quantity;
            $mrp = $item->variant->mrp ?? $item->variant->selling_price;
            $mrpTotal += $mrp * $item->quantity;
            
            $originalSellingPrice = (float) $item->variant->getRawOriginal('selling_price');
            $discountedSellingPrice = $item->variant->selling_price;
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

        $shipping = (round($subtotal) >= 499 || $subtotal === 0 || !$hasPhysicalItem) ? 0 : 50;
        $totalBeforeCoins = max(0, $subtotal - $couponDiscount - $comboDiscount + $shipping);

        // Coin Redemption Calculation
        $coinsToRedeem = 0;
        $coinsDiscount = 0.00;
        if ($request->filled('redeem_coins') && (int) $request->redeem_coins > 0) {
            if (Setting::get('rewards_redemption_status', 'active') === 'active') {
                $requestedCoins = (int) $request->redeem_coins;
                if ($requestedCoins <= ($user->coins ?? 0)) {
                    $redemptionRateCoins = (int) Setting::get('coin_redemption_rate_coins', 1);
                    $redemptionRateRs = (float) Setting::get('coin_redemption_rate_rs', 1.0);

                    if ($redemptionRateCoins > 0 && $redemptionRateRs > 0) {
                        $calculatedDiscount = floor($requestedCoins / $redemptionRateCoins) * $redemptionRateRs;
                        $coinsDiscount = min($totalBeforeCoins, $calculatedDiscount);
                        
                        if ($coinsDiscount < $calculatedDiscount) {
                            $coinsToRedeem = (int) (ceil($coinsDiscount / $redemptionRateRs) * $redemptionRateCoins);
                        } else {
                            $coinsToRedeem = $requestedCoins;
                        }
                    }
                } else {
                    return redirect()->back()->with('error', 'Insufficient coins for redemption.');
                }
            }
        }

        $total = max(0, $totalBeforeCoins - $coinsDiscount);

        // Check stock for order items
        foreach ($orderItems as $item) {
            if (!$item->variant) {
                return redirect()->back()->with('error', 'One or more book formats in your order are no longer available.');
            }
            if (!$item->variant->isDigital() && $item->variant->stock < $item->quantity) {
                return redirect()->back()->with('error', "Insufficient stock for \"{$item->book->title} ({$item->variant->format})\". Please update your cart.");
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
        $order = DB::transaction(function () use ($user, $cart, $address, $orderItems, $subtotal, $mrpTotal, $couponDiscount, $couponCode, $comboDiscount, $shipping, $total, $request, $buyNowBookId, $buyNowVariantId, $globalOfferDiscountTotal, $globalOfferName, $hasPhysicalItem, $coinsToRedeem, $coinsDiscount) {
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
                'coins_redeemed' => $coinsToRedeem,
                'coins_discount' => $coinsDiscount,
                'status' => $hasPhysicalItem ? 'confirmed' : 'delivered',
                'delivered_at' => $hasPhysicalItem ? null : now(),
                'global_offer_discount' => $globalOfferDiscountTotal,
                'global_offer_name' => $globalOfferName,
            ]);

            // Deduct redeemed coins from user balance
            $this->rewardCoinService->redeemCoinsAtCheckout($user, $order, $coinsToRedeem);

            // Log pending coins to be earned
            $this->rewardCoinService->logOrderCoinsPending($order);

            // If order is delivered immediately (e.g. digital only), mark coins as on the way
            if ($order->status === 'delivered') {
                $this->rewardCoinService->markOrderCoinsOnTheWay($order);
            }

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

                $originalSellingPrice = (float) $item->variant->getRawOriginal('selling_price');
                $originalItemSubtotal = $originalSellingPrice * $item->quantity;

                $itemSubtotal = $item->variant->selling_price * $item->quantity;

                $adminCommissionPercent = (float) Setting::get('admin_commission', 30.00);
                $originalAdminCommissionAmount = $originalItemSubtotal * ($adminCommissionPercent / 100);
                
                // Seller is paid based on their original set price
                $sellerEarning = $originalItemSubtotal - $originalAdminCommissionAmount;
                
                // Admin absorbs the global discount, receiving the remainder
                $adminCommissionAmount = $itemSubtotal - $sellerEarning;

                OrderItem::create([
                    'order_id' => $order->id,
                    'book_id' => $item->book->id,
                    'book_variant_id' => $item->book_variant_id,
                    'title' => $item->book->title,
                    'author' => $item->book->author->name ?? 'Unknown',
                    'mrp' => $item->variant->mrp ?? $item->variant->selling_price,
                    'selling_price' => $item->variant->selling_price,
                    'quantity' => $item->quantity,
                    'total_price' => $itemSubtotal,
                    'admin_commission_percent' => $adminCommissionPercent,
                    'admin_commission_amount' => $adminCommissionAmount,
                    'seller_earning' => $sellerEarning,
                    'book_details' => [
                        'isbn_10' => $item->variant->isbn_10,
                        'isbn_13' => $item->variant->isbn_13,
                        'publisher' => $item->book->publisher,
                        'edition' => $item->book->edition,
                        'language' => $item->book->language,
                        'condition' => $item->book->condition,
                        'pages' => $item->variant->pages,
                        'publication_year' => $item->book->publication_year,
                        'description' => $item->book->description,
                        'weight' => $item->variant->weight,
                        'length' => $item->variant->length,
                        'breadth' => $item->variant->breadth,
                        'height' => $item->variant->height,
                        'category_name' => $item->book->category?->name,
                        'cover_image' => $coverImage,
                        'format' => $item->variant->format,
                    ],
                ]);

                // Decrease stock
                if (!$item->variant->isDigital()) {
                    $item->variant->decrement('stock', $item->quantity);
                }
            }

            // If order has a coupon code, increment the coupon's used_count
            if ($couponCode) {
                $couponModel = Coupon::where('coupon_code', $couponCode)->first();
                if ($couponModel) {
                    $couponModel->increment('used_count');
                }
            }

            // Clear cart: in buy-now mode, only remove the ordered book variant; otherwise clear all
            if ($buyNowVariantId) {
                $cart->items()->where('book_variant_id', $buyNowVariantId)->delete();
            } elseif ($buyNowBookId) {
                $cart->items()->where('book_id', $buyNowBookId)->delete();
            } else {
                $cart->items()->delete();
            }

            session()->forget('coupon');
            session()->forget('combo_book_ids');
            session()->forget('buy_now_book_id');
            session()->forget('buy_now_variant_id');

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

    // Order success page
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
                    if ($item->book && in_array($item->book_id, $comboBookIds) && $item->variant) {
                        $comboSum += $item->variant->selling_price;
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
