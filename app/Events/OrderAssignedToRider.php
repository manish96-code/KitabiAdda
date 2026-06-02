<?php

namespace App\Events;

use App\Models\Order;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class OrderAssignedToRider implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public array $payload;

    /**
     * Create a new event instance.
     */
    public function __construct(public Order $order)
    {
        $this->payload = [
            'order_id' => $order->id,
            'order_number' => $order->order_number,
            'total' => $order->total,
            'customer_name' => $order->user?->name ?? 'Customer',
            'shipping_address' => $order->shipping_address,
            'items_count' => $order->items()->count(),
            'assigned_at' => $order->rider_assigned_at?->toISOString(),
            'payment_method' => $order->payment?->payment_method ?? 'cod',
            'message' => 'New delivery request assigned: #' . $order->order_number,
        ];
    }

    /**
     * Get the channels the event should broadcast on.
     */
    public function broadcastOn(): array
    {
        $channels = [];

        // Notify the assigned rider
        if ($this->order->rider_id) {
            $channels[] = new PrivateChannel('rider.' . $this->order->rider_id);
        }

        // Notify the customer tracking this order
        $channels[] = new PrivateChannel('order.' . $this->order->id);

        return $channels;
    }

    /**
     * The event's broadcast name.
     */
    public function broadcastAs(): string
    {
        return 'order.assigned';
    }

    /**
     * Get the data to broadcast.
     */
    public function broadcastWith(): array
    {
        return $this->payload;
    }
}
