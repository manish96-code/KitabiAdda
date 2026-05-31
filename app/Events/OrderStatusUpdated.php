<?php

namespace App\Events;

use App\Models\Order;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class OrderStatusUpdated implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public array $payload;

    /**
     * Create a new event instance.
     */
    public function __construct(public Order $order, public string $message = '')
    {
        $this->payload = [
            'order_id' => $order->id,
            'order_number' => $order->order_number,
            'status' => $order->status,
            'rider_status' => $order->rider_status,
            'rider_id' => $order->rider_id,
            'timestamp' => now()->toISOString(),
            'message' => $message,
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
