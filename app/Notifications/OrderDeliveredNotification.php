<?php

namespace App\Notifications;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;

class OrderDeliveredNotification extends Notification implements ShouldQueue
{
    use Queueable;
    /**
     * Create a new notification instance.
     */
    public function __construct(public Order $order)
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
        return ['database', 'broadcast', 'mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Order Delivered successfully! 🎉 - ' . config('app.name', 'KitabiAdda'))
            ->greeting('Hello, ' . $this->order->user->name . '!')
            ->line('Great news! Your order #' . $this->order->order_number . ' has been successfully delivered to your doorstep.')
            ->line('Our rider completed the delivery via secure OTP confirmation.')
            ->action('View Order Details', url('/orders/' . $this->order->id))
            ->line('We hope you enjoy your new books!')
            ->line('Thank you for shopping with ' . config('app.name', 'KitabiAdda') . '!');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toDatabase(object $notifiable): array
    {
        return [
            'order_id' => $this->order->id,
            'order_number' => $this->order->order_number,
            'total' => $this->order->total,
            'message' => "Your order #{$this->order->order_number} has been delivered successfully! 🎉 Enjoy your reading.",
            'type' => 'order_delivered',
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
