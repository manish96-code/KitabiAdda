<?php

namespace App\Services;

use App\Models\User;
use App\Models\Order;
use App\Models\CoinTransaction;
use App\Models\Setting;
use Illuminate\Support\Facades\DB;

class RewardCoinService
{
    /**
     * Award signup bonus coins to a new user.
     */
    public function awardSignupBonus(User $user): void
    {
        if (Setting::get('rewards_status', 'active') !== 'active') {
            return;
        }

        $signupCoins = (int) Setting::get('signup_bonus_coins', 50);
        if ($signupCoins <= 0) {
            return;
        }

        DB::transaction(function () use ($user, $signupCoins) {
            CoinTransaction::create([
                'user_id' => $user->id,
                'type' => 'signup_bonus',
                'amount' => $signupCoins,
                'status' => 'completed',
                'description' => 'Welcome bonus for joining KitabiAdda!',
            ]);

            $user->increment('coins', $signupCoins);
        });
    }

    /**
     * Log order coins as pending during checkout.
     */
    public function logOrderCoinsPending(Order $order): void
    {
        if (Setting::get('rewards_status', 'active') !== 'active') {
            return;
        }

        $rateRs = (float) Setting::get('coin_conversion_rate_rs', 100);
        $rateCoins = (int) Setting::get('coin_conversion_rate_coins', 4);

        if ($rateRs <= 0 || $rateCoins <= 0) {
            return;
        }

        // Calculate coins based on order total
        $earnedCoins = (int) (floor($order->total / $rateRs) * $rateCoins);

        if ($earnedCoins > 0) {
            CoinTransaction::create([
                'user_id' => $order->user_id,
                'order_id' => $order->id,
                'type' => 'order_credit',
                'amount' => $earnedCoins,
                'status' => 'pending',
                'description' => "Pending rewards for placing order #{$order->order_number}",
            ]);
        }
    }

    /**
     * Mark pending order coins as "on the way" when order is delivered.
     */
    public function markOrderCoinsOnTheWay(Order $order): void
    {
        $transaction = CoinTransaction::where('order_id', $order->id)
            ->where('type', 'order_credit')
            ->where('status', 'pending')
            ->first();

        if ($transaction) {
            $transaction->update([
                'status' => 'on_the_way',
                'description' => "Coins on the way for order #{$order->order_number}. Waiting for return period to end.",
            ]);
        }
    }

    /**
     * Cancel/forfeit coins earned on an order.
     */
    public function cancelOrderCoins(Order $order): void
    {
        $transaction = CoinTransaction::where('order_id', $order->id)
            ->where('type', 'order_credit')
            ->whereIn('status', ['pending', 'on_the_way', 'completed'])
            ->first();

        if ($transaction) {
            DB::transaction(function () use ($transaction, $order) {
                // If it was already completed (unlikely, but just in case), deduct coins from user
                if ($transaction->status === 'completed') {
                    $transaction->user->decrement('coins', $transaction->amount);
                }

                $transaction->update([
                    'status' => 'cancelled',
                    'description' => "Rewards cancelled for order #{$order->order_number} due to cancellation/return.",
                ]);
            });
        }
    }

    /**
     * Award review bonus coins to a user.
     */
    public function awardReviewCoins(User $user, string $type): void
    {
        if (Setting::get('rewards_status', 'active') !== 'active') {
            return;
        }

        $settingKey = $type === 'book' ? 'book_review_bonus_coins' : 'rider_review_bonus_coins';
        $reviewCoins = (int) Setting::get($settingKey, 5);
        if ($reviewCoins <= 0) {
            return;
        }

        $description = $type === 'book'
            ? 'Bonus coins for submitting a book review!'
            : 'Bonus coins for rating our delivery rider partner!';

        DB::transaction(function () use ($user, $type, $reviewCoins, $description) {
            CoinTransaction::create([
                'user_id' => $user->id,
                'type' => $type === 'book' ? 'book_review_bonus' : 'rider_review_bonus',
                'amount' => $reviewCoins,
                'status' => 'completed',
                'description' => $description,
            ]);

            $user->increment('coins', $reviewCoins);
        });
    }

    /**
     * Process coin redemption at checkout.
     */
    public function redeemCoinsAtCheckout(User $user, Order $order, int $coinsToRedeem): void
    {
        if (Setting::get('rewards_redemption_status', 'active') !== 'active' || $coinsToRedeem <= 0) {
            return;
        }

        DB::transaction(function () use ($user, $order, $coinsToRedeem) {
            CoinTransaction::create([
                'user_id' => $user->id,
                'order_id' => $order->id,
                'type' => 'order_redemption',
                'amount' => -$coinsToRedeem,
                'status' => 'completed',
                'description' => "Coins redeemed for discount at checkout for order #{$order->order_number}",
            ]);

            $user->decrement('coins', $coinsToRedeem);
        });
    }

    /**
     * Refund redeemed coins if order is cancelled.
     */
    public function refundRedeemedCoins(Order $order): void
    {
        $redemption = CoinTransaction::where('order_id', $order->id)
            ->where('type', 'order_redemption')
            ->where('status', 'completed')
            ->first();

        if ($redemption) {
            $refundAmount = abs($redemption->amount);

            DB::transaction(function () use ($redemption, $order, $refundAmount) {
                CoinTransaction::create([
                    'user_id' => $redemption->user_id,
                    'order_id' => $order->id,
                    'type' => 'redemption_refund',
                    'amount' => $refundAmount,
                    'status' => 'completed',
                    'description' => "Refunded redeemed coins for cancelled/returned order #{$order->order_number}",
                ]);

                $redemption->user->increment('coins', $refundAmount);
            });
        }
    }
}
