<?php

namespace App\Notifications;

use App\Models\Seller;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;

class SellerStatusUpdatedNotification extends Notification implements ShouldQueue
{
    use Queueable;
    /**
     * Create a new notification instance.
     */
    public function __construct(public Seller $seller, public string $status)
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
        $message = "Your seller account status has been updated to {$statusLabel}.";
        if ($this->status === 'approved') {
            $message = "Congratulations! 🎉 Your seller account has been approved. You can now manage your bookstore.";
        } elseif ($this->status === 'rejected') {
            $message = "❌ Your seller registration has been rejected. Please contact admin support for details.";
        } elseif ($this->status === 'suspended') {
            $message = "⚠️ Your seller account has been suspended. Please contact admin support for details.";
        }

        return [
            'seller_id' => $this->seller->id,
            'shop_name' => $this->seller->shop_name,
            'status' => $this->status,
            'message' => $message,
            'type' => 'seller_status_updated',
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
