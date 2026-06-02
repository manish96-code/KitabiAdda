<?php

namespace App\Events;

use App\Models\Order;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class RiderAcceptedOrder implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public array $payload;

    /**
     * Create a new event instance.
     */
    public function __construct(public Order $order)
    {
        $rider = $order->rider;

        $this->payload = [
            'order_id' => $order->id,
            'order_number' => $order->order_number,
            'rider_name' => $rider?->user?->name ?? 'Rider',
            'rider_vehicle' => $rider?->vehicle_type ?? '',
            'rider_vehicle_number' => $rider?->vehicle_number ?? '',
            'rider_phone' => $rider?->user?->mobile ?? '',
            'delivery_otp' => $order->delivery_otp,
            'accepted_at' => $order->rider_accepted_at?->toISOString(),
            'message' => 'Rider ' . ($rider?->user?->name ?? 'Rider') . ' accepted order #' . $order->order_number . '!',
        ];
    }

    /**
     * Get the channels the event should broadcast on.
     */
    public function broadcastOn(): array
    {
        return [
            // Notify customer about rider acceptance + OTP
            new PrivateChannel('order.' . $this->order->id),
            // Notify admin live board
            new PrivateChannel('admin.orders'),
        ];
    }

    /**
     * The event's broadcast name.
     */
    public function broadcastAs(): string
    {
        return 'rider.accepted';
    }

    /**
     * Get the data to broadcast.
     */
    public function broadcastWith(): array
    {
        return $this->payload;
    }
}
