<?php

namespace App\Notifications;

use App\Models\ContactUs;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;

class ContactMessageSubmittedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    // Create a new notification instance.
    public function __construct(public ContactUs $contactMessage)
    {
        //
    }

    // Get the notification's delivery channels.
    public function via(object $notifiable): array
    {
        return ['database', 'broadcast'];
    }

    // Get the array representation of the notification.
    public function toDatabase(object $notifiable): array
    {
        return [
            'contact_message_id' => $this->contactMessage->id,
            'sender_name' => $this->contactMessage->name,
            'sender_email' => $this->contactMessage->email,
            'subject' => $this->contactMessage->subject,
            'message' => "New support query from {$this->contactMessage->name}: \"{$this->contactMessage->subject}\"",
            'type' => 'contact_message',
        ];
    }

    // Get the broadcast representation of the notification.
    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage($this->toDatabase($notifiable));
    }
}
