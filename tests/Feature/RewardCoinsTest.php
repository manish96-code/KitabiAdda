<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\User;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\CoinTransaction;
use App\Services\RewardCoinService;
use App\Models\Address;
use App\Models\Book;

class RewardCoinsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Seed settings
        Setting::set('rewards_status', 'active');
        Setting::set('coin_conversion_rate_rs', '100');
        Setting::set('coin_conversion_rate_coins', '4');
        Setting::set('signup_bonus_coins', '50');
        Setting::set('book_review_bonus_coins', '5');
        Setting::set('rider_review_bonus_coins', '5');
        Setting::set('return_period_days', '7');
        Setting::set('rewards_redemption_status', 'active');
        Setting::set('coin_redemption_rate_coins', '1');
        Setting::set('coin_redemption_rate_rs', '1');
    }

    public function test_user_signup_awards_bonus_coins(): void
    {
        $user = User::factory()->create(['coins' => 0]);
        
        $service = new RewardCoinService();
        $service->awardSignupBonus($user);

        $user->refresh();
        $this->assertEquals(50, $user->coins);
        
        $this->assertDatabaseHas('coin_transactions', [
            'user_id' => $user->id,
            'type' => 'signup_bonus',
            'amount' => 50,
            'status' => 'completed',
        ]);
    }

    public function test_order_placement_logs_pending_coins(): void
    {
        $user = User::factory()->create(['coins' => 100]);
        $order = Order::create([
            'order_number' => 'ORD12345',
            'user_id' => $user->id,
            'shipping_address' => [],
            'subtotal' => 200,
            'total' => 200,
            'status' => 'confirmed',
        ]);

        $service = new RewardCoinService();
        $service->logOrderCoinsPending($order);

        // Active balance should still be 100 (pending coins not credited yet)
        $user->refresh();
        $this->assertEquals(100, $user->coins);

        $this->assertDatabaseHas('coin_transactions', [
            'user_id' => $user->id,
            'order_id' => $order->id,
            'type' => 'order_credit',
            'amount' => 8, // 200rs total / 100rs conversion * 4 coins = 8 coins
            'status' => 'pending',
        ]);
    }

    public function test_order_delivery_marks_coins_on_the_way(): void
    {
        $user = User::factory()->create(['coins' => 100]);
        $order = Order::create([
            'order_number' => 'ORD12345',
            'user_id' => $user->id,
            'shipping_address' => [],
            'subtotal' => 200,
            'total' => 200,
            'status' => 'confirmed',
        ]);

        $service = new RewardCoinService();
        $service->logOrderCoinsPending($order);
        
        // Transition order status
        $order->update(['status' => 'delivered', 'delivered_at' => now()]);
        $service->markOrderCoinsOnTheWay($order);

        // Earning should be status: on_the_way
        $this->assertDatabaseHas('coin_transactions', [
            'user_id' => $user->id,
            'order_id' => $order->id,
            'type' => 'order_credit',
            'status' => 'on_the_way',
        ]);
        
        // Available coins should still be 100
        $user->refresh();
        $this->assertEquals(100, $user->coins);
    }

    public function test_process_pending_coins_command_credits_expired_coins(): void
    {
        $user = User::factory()->create(['coins' => 100]);
        $order = Order::create([
            'order_number' => 'ORD12345',
            'user_id' => $user->id,
            'shipping_address' => [],
            'subtotal' => 200,
            'total' => 200,
            'status' => 'delivered',
            'delivered_at' => now()->subDays(8), // Exceeded return period of 7 days
        ]);

        $service = new RewardCoinService();
        $service->logOrderCoinsPending($order);
        $service->markOrderCoinsOnTheWay($order);

        // Run artisan command
        $this->artisan('rewards:process-pending-coins')->assertSuccessful();

        // Coins should now be completed and available
        $this->assertDatabaseHas('coin_transactions', [
            'user_id' => $user->id,
            'order_id' => $order->id,
            'type' => 'order_credit',
            'status' => 'completed',
        ]);

        $user->refresh();
        $this->assertEquals(108, $user->coins); // 100 + 8 = 108
    }

    public function test_order_cancellation_refunds_redeemed_coins_and_cancels_earnings(): void
    {
        $user = User::factory()->create(['coins' => 100]);
        
        $order = Order::create([
            'order_number' => 'ORD12345',
            'user_id' => $user->id,
            'shipping_address' => [],
            'subtotal' => 200,
            'total' => 180, // 200 - 20 (coin discount)
            'coins_redeemed' => 20,
            'coins_discount' => 20.00,
            'status' => 'confirmed',
        ]);

        $service = new RewardCoinService();
        
        // Redeem at checkout
        $service->redeemCoinsAtCheckout($user, $order, 20);
        $user->refresh();
        $this->assertEquals(80, $user->coins); // 100 - 20 = 80

        // Earning logged
        $service->logOrderCoinsPending($order);

        // Cancel order
        $order->update(['status' => 'cancelled']);
        $service->cancelOrderCoins($order);
        $service->refundRedeemedCoins($order);

        // User should have their 20 coins refunded back to balance
        $user->refresh();
        $this->assertEquals(100, $user->coins);

        // Earnings should be marked cancelled
        $this->assertDatabaseHas('coin_transactions', [
            'user_id' => $user->id,
            'order_id' => $order->id,
            'type' => 'order_credit',
            'status' => 'cancelled',
        ]);

        // Refund transaction logged
        $this->assertDatabaseHas('coin_transactions', [
            'user_id' => $user->id,
            'order_id' => $order->id,
            'type' => 'redemption_refund',
            'amount' => 20,
        ]);
    }
}
