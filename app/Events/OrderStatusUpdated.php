<?php

namespace App\Events;

use App\Models\Order;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class OrderStatusUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public array $payload;

    public function __construct(public Order $order, public string $message = '')
    {
        $orderNumber = $order->order_number;

        // Default messages
        $customerMessage = $message;
        $adminMessage = $message;
        $riderMessage = $message;
        $sellerMessage = $message;

        if ($message === 'Rider did not respond within 5 minutes. Auto-rejected.') {
            $customerMessage = 'We are assigning a new delivery partner for your order.';
            $adminMessage = "Rider did not respond within 5 minutes. Order #{$orderNumber} auto-rejected.";
            $riderMessage = "Delivery request for order #{$orderNumber} timed out.";
            $sellerMessage = "We are assigning a new delivery partner for order #{$orderNumber}.";
        } elseif ($message === 'Rider rejected the delivery request.') {
            $customerMessage = 'We are assigning a new delivery partner for your order.';
            $adminMessage = "Rider declined the delivery request for order #{$orderNumber}.";
            $riderMessage = "You declined the delivery request for order #{$orderNumber}.";
            $sellerMessage = "We are assigning a new delivery partner for order #{$orderNumber}.";
        } elseif ($message === 'Rider picked up an item from seller.') {
            $customerMessage = 'Rider is picking up your items from sellers!';
            $adminMessage = "Rider picked up an item for order #{$orderNumber}.";
            $riderMessage = "Item marked as picked up for order #{$orderNumber}.";
            $sellerMessage = "Rider picked up your item for order #{$orderNumber}.";
        } elseif ($message === 'Rider is on the way to deliver your order.') {
            $customerMessage = 'Rider is on the way to deliver your order.';
            $adminMessage = "Rider is on the way to deliver order #{$orderNumber}.";
            $riderMessage = "You are on the way to deliver order #{$orderNumber}.";
            $sellerMessage = "Order #{$orderNumber} is on the way for delivery.";
        } elseif ($message === 'Order has been delivered successfully!') {
            $customerMessage = 'Your order has been delivered successfully!';
            $adminMessage = "Order #{$orderNumber} has been delivered successfully.";
            $riderMessage = "Order #{$orderNumber} delivered successfully.";
            $sellerMessage = "Order #{$orderNumber} has been delivered successfully.";
        }

        $this->payload = [
            'order_id' => $order->id,
            'order_number' => $orderNumber,
            'status' => $order->status,
            'rider_status' => $order->rider_status,
            'rider_id' => $order->rider_id,
            'timestamp' => now()->toISOString(),
            'message' => $message,
            'customer_message' => $customerMessage,
            'admin_message' => $adminMessage,
            'rider_message' => $riderMessage,
            'seller_message' => $sellerMessage,
        ];
    }


    public function broadcastOn(): array
    {
        $channels = [
            // Notify customer
            new PrivateChannel('order.' . $this->order->id),
            // Notify admin
            new PrivateChannel('admin.orders'),
        ];

        // Notify the assigned rider
        if ($this->order->rider_id) {
            $channels[] = new PrivateChannel('rider.' . $this->order->rider_id);
        }

        return $channels;
    }

    /**
     * The event's broadcast name.
     */
    public function broadcastAs(): string
    {
        return 'order.status.updated';
    }

    /**
     * Get the data to broadcast.
     */
    public function broadcastWith(): array
    {
        return $this->payload;
    }
}
