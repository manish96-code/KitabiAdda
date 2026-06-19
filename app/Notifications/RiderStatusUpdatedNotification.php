<?php

namespace App\Notifications;

use App\Models\Rider;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;

class RiderStatusUpdatedNotification extends Notification implements ShouldQueue
{
    use Queueable;
    /**
     * Create a new notification instance.
     */
    public function __construct(public Rider $rider, public string $status)
    {
        //
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'broadcast'];
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toDatabase(object $notifiable): array
    {
        $statusLabel = ucfirst($this->status);
        $message = "Your rider verification status has been updated to {$statusLabel}.";
        if ($this->status === 'approved') {
            $message = "Congratulations! 🎉 Your rider profile has been verified and approved. You can now accept deliveries.";
        } elseif ($this->status === 'rejected') {
            $message = "❌ Your rider registration has been rejected. Please verify your documents and try again.";
        } elseif ($this->status === 'suspended') {
            $message = "⚠️ Your rider profile has been suspended. Please contact admin support for details.";
        }

        return [
            'rider_id' => $this->rider->id,
            'status' => $this->status,
            'message' => $message,
            'type' => 'rider_status_updated',
        ];
    }

    /**
     * Get the broadcast representation of the notification.
     */
    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage($this->toDatabase($notifiable));
    }
}
