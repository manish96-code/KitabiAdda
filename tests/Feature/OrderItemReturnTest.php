<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\User;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Rider;
use App\Models\Setting;
use App\Models\Payment;
use App\Models\ReturnRequest;
use App\Models\ReturnRequestItem;
use App\Models\CoinTransaction;
use App\Services\RewardCoinService;

class OrderItemReturnTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Rider $rider;
    protected Order $order;
    protected OrderItem $item1;
    protected OrderItem $item2;

    protected function setUp(): void
    {
        parent::setUp();

        // Seed settings
        Setting::set('return_period_days', '7');
        Setting::set('coin_conversion_rate_rs', '100');
        Setting::set('coin_conversion_rate_coins', '4');

        // Create user & rider
        $this->user = User::factory()->create(['coins' => 100, 'wallet_balance' => 0.00]);
        $riderUser = User::factory()->create(['role' => 'rider']);
        $this->rider = Rider::create([
            'user_id' => $riderUser->id,
            'status' => 'approved',
            'online_status' => true,
        ]);

        // Create delivered order
        $this->order = Order::create([
            'order_number' => 'ORD-RETURN-TEST',
            'user_id' => $this->user->id,
            'shipping_address' => [
                'receiver_name' => 'John Doe',
                'receiver_phone' => '1234567890',
                'address_line_1' => '123 Test St',
                'city' => 'Testville',
                'state' => 'TX',
                'pincode' => '12345',
            ],
            'subtotal' => 1000.00,
            'coupon_discount' => 200.00,
            'coupon_code' => 'TEST200',
            'shipping' => 50.00,
            'total' => 850.00,
            'coins_redeemed' => 100,
            'coins_discount' => 100.00,
            'status' => 'delivered',
            'delivered_at' => now()->subDays(2), // within 7 days
        ]);

        // Create payment
        Payment::create([
            'order_id' => $this->order->id,
            'payment_method' => 'online',
            'payment_status' => 'success',
            'amount' => 850.00,
        ]);

        // Create order items
        $this->item1 = OrderItem::create([
            'order_id' => $this->order->id,
            'book_id' => 1,
            'title' => 'Laravel Book',
            'author' => 'Author A',
            'quantity' => 1,
            'selling_price' => 400.00,
            'mrp' => 500.00,
            'seller_earning' => 280.00,
        ]);

        $this->item2 = OrderItem::create([
            'order_id' => $this->order->id,
            'book_id' => 2,
            'title' => 'React Book',
            'author' => 'Author B',
            'quantity' => 1,
            'selling_price' => 600.00,
            'mrp' => 700.00,
            'seller_earning' => 420.00,
        ]);

        // Log pending coins for the order
        $rewardService = new RewardCoinService();
        $rewardService->logOrderCoinsPending($this->order);
        // Transition pending to on the way since delivered
        $rewardService->markOrderCoinsOnTheWay($this->order);
    }

    public function test_customer_can_submit_return_request(): void
    {
        $this->actingAs($this->user);

        $response = $this->post(route('customer.returns.store'), [
            'order_id' => $this->order->id,
            'refund_method' => 'wallet',
            'items' => [
                [
                    'order_item_id' => $this->item1->id,
                    'quantity' => 1,
                    'reason' => 'Damaged Product',
                    'description' => 'Cover torn',
                ]
            ]
        ]);

        $response->assertStatus(302);
        $response->assertSessionHas('success');

        // Assert return request created
        $this->assertDatabaseHas('return_requests', [
            'order_id' => $this->order->id,
            'user_id' => $this->user->id,
            'status' => 'requested',
            'refund_method' => 'wallet',
        ]);

        // Assert return item created with correct proportional calculations
        // subtotal = 1000, item1 price = 400. Ratio = 0.4.
        // coupon_discount = 200 * 0.4 = 80.
        // refund_amount = 400 - 80 = 320.
        // refund_coins = 100 redeemed * 0.4 = 40.
        $this->assertDatabaseHas('return_request_items', [
            'order_item_id' => $this->item1->id,
            'quantity' => 1,
            'reason' => 'Damaged Product',
            'refund_amount' => 320.00,
            'refund_coins' => 40,
        ]);
    }

    public function test_customer_cannot_return_item_outside_period(): void
    {
        // Change delivered_at to 10 days ago
        $this->order->update(['delivered_at' => now()->subDays(10)]);

        $this->actingAs($this->user);

        $response = $this->post(route('customer.returns.store'), [
            'order_id' => $this->order->id,
            'refund_method' => 'wallet',
            'items' => [
                [
                    'order_item_id' => $this->item1->id,
                    'quantity' => 1,
                    'reason' => 'Damaged Product',
                ]
            ]
        ]);

        $response->assertSessionHasErrors(['order_id']);
    }

    public function test_admin_can_assign_rider_and_rider_can_accept_and_deliver(): void
    {
        // 1. Submit return request
        $returnRequest = ReturnRequest::create([
            'order_id' => $this->order->id,
            'user_id' => $this->user->id,
            'status' => 'requested',
            'refund_method' => 'wallet',
        ]);

        ReturnRequestItem::create([
            'return_request_id' => $returnRequest->id,
            'order_item_id' => $this->item1->id,
            'quantity' => 1,
            'reason' => 'Damaged Product',
            'refund_amount' => 320.00,
            'refund_coins' => 40,
        ]);

        // 2. Admin assign rider
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin);

        $response = $this->post(route('admin.returns.assignRider', $returnRequest->id), [
            'rider_id' => $this->rider->id,
            'remarks' => 'Collect ASAP',
        ]);

        $response->assertStatus(302);
        
        $this->assertDatabaseHas('return_requests', [
            'id' => $returnRequest->id,
            'status' => 'rider_assigned',
        ]);

        $this->assertDatabaseHas('return_pickups', [
            'return_request_id' => $returnRequest->id,
            'rider_id' => $this->rider->id,
            'status' => 'assigned',
        ]);

        // 3. Rider door step verification & collection
        $this->actingAs($this->rider->user);

        $response = $this->post(route('rider.returns.verify', $returnRequest->id), [
            'verification_status' => 'accepted',
            'verification_notes' => 'Checked ISBN, condition verified.',
        ]);

        $response->assertStatus(302);

        $this->assertDatabaseHas('return_requests', [
            'id' => $returnRequest->id,
            'status' => 'picked_up',
        ]);

        $this->assertDatabaseHas('return_pickups', [
            'return_request_id' => $returnRequest->id,
            'status' => 'completed',
            'verification_status' => 'accepted',
        ]);

        // 4. Rider deliver to seller
        $response = $this->post(route('rider.returns.deliver', $returnRequest->id));

        $response->assertStatus(302);

        $this->assertDatabaseHas('return_requests', [
            'id' => $returnRequest->id,
            'status' => 'delivered_to_seller',
        ]);
    }

    public function test_admin_can_process_refund_and_coins_accounting(): void
    {
        // Setup return request at delivered_to_seller status
        $returnRequest = ReturnRequest::create([
            'order_id' => $this->order->id,
            'user_id' => $this->user->id,
            'status' => 'delivered_to_seller',
            'refund_method' => 'wallet',
        ]);

        ReturnRequestItem::create([
            'return_request_id' => $returnRequest->id,
            'order_item_id' => $this->item1->id,
            'quantity' => 1,
            'reason' => 'Damaged Product',
            'refund_amount' => 320.00,
            'refund_coins' => 40,
        ]);

        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin);

        $response = $this->post(route('admin.returns.refund', $returnRequest->id));

        $response->assertStatus(302);

        // Assert return status updated
        $this->assertDatabaseHas('return_requests', [
            'id' => $returnRequest->id,
            'status' => 'refund_completed',
        ]);

        // Assert customer wallet credited with refund amount (320.00)
        $this->user->refresh();
        $this->assertEquals(320.00, $this->user->wallet_balance);

        // Assert customer rewarded coins balance updated
        // Initial coins = 100. Proportional coins redeemed refunded = 40.
        // Proportional earned coins deducted:
        // Total earned coins pending/on the way was:
        // Order subtotal = 1000rs. convert 100rs -> 4 coins => Total earned = 34 coins (excluding coupon/coins discount, based on total paid = 850rs / 100rs conversion * 4 = 34 coins).
        // Proportional ratio = 320.00 / 850.00 = 0.376.
        // Proportional earned coins to deduct = floor(34 * 0.376) = 12 coins.
        // Let's assert user coins: 100 + 40 (redeemed refunded) = 140.
        $this->assertEquals(140, $this->user->coins);

        // Assert deduction coin transaction logged
        $this->assertDatabaseHas('coin_transactions', [
            'user_id' => $this->user->id,
            'type' => 'order_refund_debit',
            'amount' => -12,
        ]);

        // Assert redemption refund transaction logged
        $this->assertDatabaseHas('coin_transactions', [
            'user_id' => $this->user->id,
            'type' => 'redemption_refund',
            'amount' => 40,
        ]);
    }
}
