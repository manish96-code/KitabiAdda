<?php

namespace App\Events;

use App\Models\Rider;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class RiderOnlineStatusChanged implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public array $payload;

    public function __construct(public Rider $rider)
    {
        $this->payload = [
            'rider_id' => $rider->id,
            'rider_name' => $rider->user?->name ?? 'Rider',
            'is_online' => $rider->is_online,
        ];
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('admin.orders'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'rider.online.changed';
    }

    public function broadcastWith(): array
    {
        return $this->payload;
    }
}
