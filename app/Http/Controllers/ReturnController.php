<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ReturnRequest;
use App\Models\ReturnRequestItem;
use App\Models\ReturnImage;
use App\Models\ReturnPickup;
use App\Models\Refund;
use App\Models\RefundTransaction;
use App\Models\ReturnStatusHistory;
use App\Models\Rider;
use App\Models\Setting;
use App\Models\CoinTransaction;
use App\Services\RewardCoinService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class ReturnController extends Controller
{
    // ----------------------------------------------------
    // CUSTOMER ACTIONS
    // ----------------------------------------------------

    public function storeRequest(Request $request)
    {
        $request->validate([
            'order_id' => 'required|exists:orders,id',
            'items' => 'required|array|min:1',
            'items.*.order_item_id' => 'required|exists:order_items,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.reason' => 'required|string|in:Wrong Product,Damaged Product,Missing Pages,Wrong Edition,Quality Issue,Defective Product,Other',
            'items.*.description' => 'nullable|string',
            'refund_method' => 'required|string|in:original_payment_method,wallet,manual,bank_transfer',
            'bank_details' => 'required_if:refund_method,bank_transfer|array',
            'bank_details.account_name' => 'required_if:refund_method,bank_transfer|nullable|string|min:3',
            'bank_details.account_number' => 'required_if:refund_method,bank_transfer|nullable|string|min:9|max:18',
            'bank_details.bank_name' => 'required_if:refund_method,bank_transfer|nullable|string',
            'bank_details.ifsc_code' => 'required_if:refund_method,bank_transfer|nullable|string|regex:/^[A-Z]{4}0[A-Z0-9]{6}$/',
            'images' => 'nullable|array',
            'images.*' => 'nullable|image|max:5120',
        ]);

        $order = Order::with('items')->findOrFail($request->order_id);

        // Security check: order belongs to current user
        if ($order->user_id !== Auth::id()) {
            abort(403, 'Unauthorized access.');
        }

        // Check if order is delivered
        if ($order->status !== 'delivered') {
            throw ValidationException::withMessages(['order_id' => 'Returns can only be requested for delivered orders.']);
        }

        // Check return period
        $returnPeriodDays = (int) Setting::get('return_period_days', 7);
        $deliveredAt = $order->delivered_at;
        if (!$deliveredAt || now()->diffInDays($deliveredAt) > $returnPeriodDays) {
            throw ValidationException::withMessages(['order_id' => 'The return period for this order has expired.']);
        }

        // Validate items and verify no active returns exist for them
        $itemsData = [];
        $orderSubtotal = $order->subtotal ?: 1.0;
        $totalItemsCount = $order->items->sum('quantity');

        // Already returned count
        $alreadyReturnedCount = ReturnRequestItem::whereHas('returnRequest', function ($q) use ($order) {
            $q->where('order_id', $order->id)->whereNotIn('status', ['rejected', 'closed']);
        })->sum('quantity');

        $currentReturnCount = 0;

        foreach ($request->items as $itemReq) {
            $orderItem = $order->items->where('id', $itemReq['order_item_id'])->first();
            if (!$orderItem) {
                throw ValidationException::withMessages(['items' => 'Invalid order item specified.']);
            }

            if ($itemReq['quantity'] > $orderItem->quantity) {
                throw ValidationException::withMessages(['items' => "Cannot return quantity {$itemReq['quantity']} as only {$orderItem->quantity} were purchased."]);
            }

            // Check if item is a digital format (e-book, audiobook) which cannot be returned
            $details = $orderItem->book_details;
            $format = strtolower($details['format'] ?? '');
            if (in_array($format, ['ebook', 'audiobook'])) {
                throw ValidationException::withMessages(['items' => "Digital items like {$details['format']}s cannot be returned."]);
            }

            // Check duplicate active returns
            $hasActiveReturn = ReturnRequestItem::where('order_item_id', $orderItem->id)
                ->whereHas('returnRequest', function ($q) {
                    $q->whereNotIn('status', ['rejected', 'closed']);
                })->exists();

            if ($hasActiveReturn) {
                throw ValidationException::withMessages(['items' => "An active return request already exists for book '{$orderItem->title}'."]);
            }

            $currentReturnCount += $itemReq['quantity'];

            // Calculate refund amount
            // Formula: (item_selling_price * qty) - proportional coupon discount
            $itemRatio = ($orderItem->selling_price * $itemReq['quantity']) / $orderSubtotal;
            $itemCouponDiscount = round($order->coupon_discount * $itemRatio, 2);
            $refundAmount = ($orderItem->selling_price * $itemReq['quantity']) - $itemCouponDiscount;

            // Proportional coins redeemed refund calculation
            $refundCoins = (int) round($order->coins_redeemed * $itemRatio);

            $itemsData[] = [
                'order_item' => $orderItem,
                'quantity' => $itemReq['quantity'],
                'reason' => $itemReq['reason'],
                'description' => $itemReq['description'] ?? null,
                'refund_amount' => $refundAmount,
                'refund_coins' => $refundCoins,
            ];
        }

        // Validate COD refund method restriction
        if ($order->payment && $order->payment->payment_method === 'cod' && $request->refund_method === 'original_payment_method') {
            throw ValidationException::withMessages(['refund_method' => 'Original payment method refund is not available for Cash on Delivery orders.']);
        }

        // Handle shipping fee refund on Full Returns
        $isFullReturn = ($alreadyReturnedCount + $currentReturnCount) === $totalItemsCount;
        if ($isFullReturn && $order->shipping > 0) {
            // Allocate shipping fee refund to the first returned item in this request
            $itemsData[0]['refund_amount'] += $order->shipping;
        }

        return DB::transaction(function () use ($order, $request, $itemsData) {
            $returnRequest = ReturnRequest::create([
                'order_id' => $order->id,
                'user_id' => Auth::id(),
                'status' => 'requested',
                'refund_method' => $request->refund_method,
                'bank_details' => $request->refund_method === 'bank_transfer' ? $request->bank_details : null,
            ]);

            // Save items
            foreach ($itemsData as $data) {
                ReturnRequestItem::create([
                    'return_request_id' => $returnRequest->id,
                    'order_item_id' => $data['order_item']->id,
                    'quantity' => $data['quantity'],
                    'reason' => $data['reason'],
                    'description' => $data['description'],
                    'refund_amount' => $data['refund_amount'],
                    'refund_coins' => $data['refund_coins'],
                ]);
            }

            // Save customer images
            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $image) {
                    $path = $image->store('return_images', 'public');
                    ReturnImage::create([
                        'return_request_id' => $returnRequest->id,
                        'image_path' => $path,
                        'uploaded_by' => 'customer',
                    ]);
                }
            }

            // Save initial status history log
            ReturnStatusHistory::create([
                'return_request_id' => $returnRequest->id,
                'status' => 'requested',
                'changed_by' => Auth::id(),
                'remarks' => 'Return request submitted by customer.',
            ]);

            // Notify admins
            $admins = \App\Models\User::where('role', 'admin')->get();
            \Illuminate\Support\Facades\Notification::send($admins, new \App\Notifications\ReturnRequestSubmittedNotification($returnRequest));

            return redirect()->back()->with('success', 'Return request submitted successfully.');
        });
    }

    // ----------------------------------------------------
    // ADMIN ACTIONS
    // ----------------------------------------------------

    public function adminIndex()
    {
        $returns = ReturnRequest::with(['order', 'user', 'items.orderItem', 'images', 'pickup.rider.user'])
            ->latest()
            ->paginate(15);

        $riders = $this->getAvailableRiders();

        return inertia('Admin/Returns/Index', [
            'returns' => $returns,
            'riders' => $riders,
        ]);
    }

    public function adminShow($id)
    {
        $returnRequest = ReturnRequest::with([
            'order.items',
            'user',
            'items.orderItem.variant',
            'images',
            'pickup.rider.user',
            'refund',
            'statusHistory.performer'
        ])->findOrFail($id);

        $riders = $this->getAvailableRiders();

        return inertia('Admin/Returns/Show', [
            'returnRequest' => $returnRequest,
            'riders' => $riders,
        ]);
    }

    public function assignRider(Request $request, $id)
    {
        $request->validate([
            'rider_id' => 'required|exists:riders,id',
            'scheduled_at' => 'nullable|date',
            'remarks' => 'nullable|string',
        ]);

        $returnRequest = ReturnRequest::findOrFail($id);

        if (!in_array($returnRequest->status, ['requested', 'approved', 'rider_assigned'])) {
            return back()->with('error', 'Cannot assign rider to return in this status.');
        }

        DB::transaction(function () use ($returnRequest, $request) {
            $returnRequest->update([
                'status' => 'rider_assigned',
            ]);

            // Update or create return pickup details
            ReturnPickup::updateOrCreate(
                ['return_request_id' => $returnRequest->id],
                [
                    'rider_id' => $request->rider_id,
                    'status' => 'assigned',
                    'scheduled_at' => $request->scheduled_at ?: now()->addDay(),
                ]
            );

            // Log history
            ReturnStatusHistory::create([
                'return_request_id' => $returnRequest->id,
                'status' => 'rider_assigned',
                'changed_by' => Auth::id(),
                'remarks' => $request->remarks ?: 'Rider assigned by admin.',
            ]);
        });

        return back()->with('success', 'Rider assigned to return pickup successfully.');
    }

    public function processRefund(Request $request, $id)
    {
        $request->validate([
            'remarks' => 'nullable|string',
        ]);

        $returnRequest = ReturnRequest::with(['items', 'user', 'order'])->findOrFail($id);

        if ($returnRequest->status !== 'delivered_to_seller') {
            return back()->with('error', 'Refund is only eligible after returned product is delivered to the seller.');
        }

        $totalAmount = $returnRequest->items->sum('refund_amount');
        $totalCoins = $returnRequest->items->sum('refund_coins');

        DB::transaction(function () use ($returnRequest, $request, $totalAmount, $totalCoins) {
            $returnRequest->update([
                'status' => 'refund_completed',
            ]);

            $refund = Refund::create([
                'return_request_id' => $returnRequest->id,
                'user_id' => $returnRequest->user_id,
                'amount' => $totalAmount,
                'coins' => $totalCoins,
                'method' => $returnRequest->refund_method,
                'status' => 'completed',
            ]);

            // Wallet Refund Logic
            if ($returnRequest->refund_method === 'wallet') {
                $returnRequest->user->increment('wallet_balance', $totalAmount);

                RefundTransaction::create([
                    'refund_id' => $refund->id,
                    'transaction_id' => 'WT' . strtoupper(substr(uniqid(), -8)),
                    'gateway' => 'wallet',
                    'amount' => $totalAmount,
                    'status' => 'completed',
                    'payload' => ['description' => 'Wallet balance credited on returned items.'],
                ]);
            } else {
                RefundTransaction::create([
                    'refund_id' => $refund->id,
                    'transaction_id' => 'MN' . strtoupper(substr(uniqid(), -8)),
                    'gateway' => $returnRequest->refund_method === 'original_payment_method' ? 'razorpay' : 'manual',
                    'amount' => $totalAmount,
                    'status' => 'completed',
                    'payload' => ['description' => 'Manual refund completed.'],
                ]);
            }

            // Loyalty Coins Reversal & Refund Logic
            $rewardService = app(RewardCoinService::class);
            
            // 1. Deduct proportional earned coins
            $orderTotal = $returnRequest->order->total ?: 1.0;
            $earnedTransaction = CoinTransaction::where('order_id', $returnRequest->order_id)
                ->where('type', 'order_credit')
                ->first();

            if ($earnedTransaction && $earnedTransaction->amount > 0) {
                $ratio = $totalAmount / $orderTotal;
                $coinsToDeduct = (int) floor($earnedTransaction->amount * $ratio);

                if ($coinsToDeduct > 0) {
                    CoinTransaction::create([
                        'user_id' => $returnRequest->user_id,
                        'order_id' => $returnRequest->order_id,
                        'type' => 'order_refund_debit',
                        'amount' => -$coinsToDeduct,
                        'status' => 'completed',
                        'description' => "Coins deducted on return of items from order #{$returnRequest->order->order_number}.",
                    ]);

                    // Deduct if coins were already credited to available balance
                    if ($earnedTransaction->status === 'completed') {
                        $returnRequest->user->decrement('coins', $coinsToDeduct);
                    } else {
                        // Subtract from the pending transaction amount
                        $newAmt = max(0, $earnedTransaction->amount - $coinsToDeduct);
                        $earnedTransaction->update(['amount' => $newAmt]);
                    }
                }
            }

            // 2. Credit back proportional redeemed coins used during checkout
            if ($totalCoins > 0) {
                CoinTransaction::create([
                    'user_id' => $returnRequest->user_id,
                    'order_id' => $returnRequest->order_id,
                    'type' => 'redemption_refund',
                    'amount' => $totalCoins,
                    'status' => 'completed',
                    'description' => "Redeemed coins refunded for return of items from order #{$returnRequest->order->order_number}.",
                ]);

                $returnRequest->user->increment('coins', $totalCoins);
            }

            // Update parent order status to returned if ALL items in order have been returned
            $totalOrderQty = $returnRequest->order->items->sum('quantity');
            $allReturnedQty = ReturnRequestItem::whereHas('returnRequest', function ($q) use ($returnRequest) {
                $q->where('order_id', $returnRequest->order_id)->where('status', 'refund_completed');
            })->sum('quantity');

            if ($allReturnedQty >= $totalOrderQty) {
                $returnRequest->order->update(['status' => 'returned']);
            }

            // Log history
            ReturnStatusHistory::create([
                'return_request_id' => $returnRequest->id,
                'status' => 'refund_completed',
                'changed_by' => Auth::id(),
                'remarks' => $request->remarks ?: 'Refund processed successfully.',
            ]);
        });

        return back()->with('success', 'Refund has been processed successfully.');
    }

    // ----------------------------------------------------
    // RIDER ACTIONS
    // ----------------------------------------------------

    public function riderVerify(Request $request, $id)
    {
        $request->validate([
            'verification_status' => 'required|string|in:accepted,rejected',
            'verification_notes' => 'required|string|min:5',
            'images' => 'nullable|array',
            'images.*' => 'nullable|image|max:5120',
        ]);

        $returnRequest = ReturnRequest::findOrFail($id);
        $pickup = ReturnPickup::where('return_request_id', $returnRequest->id)->firstOrFail();

        // Check assigned rider
        $rider = Auth::user()->rider;
        if (!$rider || $pickup->rider_id !== $rider->id) {
            abort(403, 'Unauthorized.');
        }

        if ($returnRequest->status !== 'rider_assigned') {
            return back()->with('error', 'Cannot perform pickup verification in this status.');
        }

        DB::transaction(function () use ($returnRequest, $pickup, $request) {
            $status = $request->verification_status === 'accepted' ? 'picked_up' : 'closed';
            
            $returnRequest->update([
                'status' => $status,
            ]);

            $pickup->update([
                'status' => $request->verification_status === 'accepted' ? 'completed' : 'rejected',
                'verification_status' => $request->verification_status,
                'verification_notes' => $request->verification_notes,
                'completed_at' => now(),
            ]);

            // Save rider uploaded validation images
            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $image) {
                    $path = $image->store('return_images', 'public');
                    ReturnImage::create([
                        'return_request_id' => $returnRequest->id,
                        'image_path' => $path,
                        'uploaded_by' => 'rider',
                    ]);
                }
            }

            // Log history
            ReturnStatusHistory::create([
                'return_request_id' => $returnRequest->id,
                'status' => $status,
                'changed_by' => Auth::id(),
                'remarks' => "Rider verification: " . strtoupper($request->verification_status) . ". Notes: " . $request->verification_notes,
            ]);
        });

        return back()->with('success', 'Rider pickup verification logged successfully.');
    }

    public function riderDeliverToSeller(Request $request, $id)
    {
        $returnRequest = ReturnRequest::findOrFail($id);
        $pickup = ReturnPickup::where('return_request_id', $returnRequest->id)->firstOrFail();

        $rider = Auth::user()->rider;
        if (!$rider || $pickup->rider_id !== $rider->id) {
            abort(403, 'Unauthorized.');
        }

        if ($returnRequest->status !== 'picked_up') {
            return back()->with('error', 'Cannot mark as delivered to seller in this status.');
        }

        DB::transaction(function () use ($returnRequest) {
            $returnRequest->update([
                'status' => 'delivered_to_seller',
            ]);

            ReturnStatusHistory::create([
                'return_request_id' => $returnRequest->id,
                'status' => 'delivered_to_seller',
                'changed_by' => Auth::id(),
                'remarks' => 'Rider delivered returned package to the seller.',
            ]);
        });

        return back()->with('success', 'Return order package marked as delivered back to seller.');
    }


    // Get available online, approved and non-suspended riders.
    private function getAvailableRiders()
    {
        return Rider::with('user')
            ->where('status', 'approved')
            ->where('is_online', true)
            ->whereHas('user', function ($q) {
                $q->where('account_status', '!=', 'suspended');
            })
            ->get();
    }
}
