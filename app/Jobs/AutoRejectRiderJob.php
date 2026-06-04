<?php

namespace App\Jobs;

use App\Models\Order;
use App\Events\OrderStatusUpdated;
use App\Models\RiderAssignment;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class AutoRejectRiderJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public int $orderId,
        public int $riderId
    ) {}

    /**
     * Execute the job.
     * 
     * If the rider hasn't accepted/rejected within 5 minutes,
     * auto-reject and unassign the rider so admin can re-assign.
     */
    public function handle(): void
    {
        $order = Order::find($this->orderId);

        // Order not found or already processed — do nothing
        if (!$order) {
            return;
        }

        // Only auto-reject if rider is still the same AND status is still pending
        if ($order->rider_id !== $this->riderId || $order->rider_status !== 'pending') {
            return;
        }

        // Log the auto-rejection event
        RiderAssignment::create([
            'rider_id'     => $this->riderId,
            'order_id'     => $order->id,
            'action'       => 'rejected',
            'performed_by' => null,
            'notes'        => 'Auto-rejected: Rider did not respond within 5 minutes.',
        ]);

        // Auto-reject: unassign rider
        $order->update([
            'rider_id'     => null,
            'rider_status' => null,
            'delivery_otp' => null,
        ]);

        // Broadcast the auto-rejection
        broadcast(new OrderStatusUpdated($order, 'Rider did not respond within 5 minutes. Auto-rejected.'))->toOthers();
    }
}
