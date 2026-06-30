<?php

use App\Models\Order;
use Illuminate\Support\Facades\Broadcast;

// User notification channel (existing)
Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

// Rider private channel — for delivery requests
Broadcast::channel('rider.{riderId}', function ($user, $riderId) {
    return $user->rider && $user->rider->id === (int) $riderId;
});

// Order tracking channel — customer, assigned rider, or admin
Broadcast::channel('order.{orderId}', function ($user, $orderId) {
    $order = Order::find($orderId);
    if (!$order)
        return false;

    // Customer who owns the order
    if ($order->user_id === $user->id)
        return true;

    // Assigned rider
    if ($user->rider && $order->rider_id === $user->rider->id)
        return true;

    // Admin
    if ($user->role === 'admin')
        return true;

    // Seller who sold a book in this order
    if ($user->role === 'seller') {
        return $order->items()->whereHas('book', function ($q) use ($user) {
            $q->where('seller_id', $user->id);
        })->exists();
    }

    return false;
});

// Admin live order board channel
Broadcast::channel('admin.orders', function ($user) {
    return $user->role === 'admin';
});
