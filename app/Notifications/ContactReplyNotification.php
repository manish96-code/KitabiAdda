<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ContactReplyNotification extends Notification
{
    use Queueable;

    // Create a new notification instance.
    public function __construct(
        public string $name,
        public string $subject,
        public string $replyMessage
    ) {
        //
    }

    // Get the notification's delivery channels.
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    // Get the mail representation of the notification.
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Reply to your query - KitabiAdda')
            ->view('emails.contact_reply', [
                'name' => $this->name,
                'subject' => $this->subject,
                'replyMessage' => $this->replyMessage,
            ]);
    }
}
