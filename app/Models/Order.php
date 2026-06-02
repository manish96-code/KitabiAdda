<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'order_number',
        'user_id',
        'rider_id',
        'rider_status',
        'rider_rejections',
        'delivery_otp',
        'delivery_otp_expires_at',
        'rider_assigned_at',
        'rider_accepted_at',
        'picked_up_at',
        'on_the_way_at',
        'delivered_at',
        'shipping_address',
        'subtotal',
        'tax_amount',
        'discount',
        'coupon_discount',
        'coupon_code',
        'shipping',
        'total',
        'status',
    ];

    /**
     * Get the user that owns the order.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the rider assigned to the order.
     */
    public function rider()
    {
        return $this->belongsTo(Rider::class);
    }

    /**
     * Get the items for the order.
     */
    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    /**
     * Get the payment associated with the order.
     */
    public function payment()
    {
        return $this->hasOne(Payment::class);
    }

    /**
     * Check if all order items have been picked up from their sellers.
     */
    public function isPickupComplete(): bool
    {
        return $this->items()->whereNull('picked_up_at')->count() === 0;
    }

    /**
     * Cast attributes to native types.
     */
    protected function casts(): array
    {
        return [
            'shipping_address' => 'array',
            'rider_rejections' => 'array',
            'delivery_otp_expires_at' => 'datetime',
            'rider_assigned_at' => 'datetime',
            'rider_accepted_at' => 'datetime',
            'picked_up_at' => 'datetime',
            'on_the_way_at' => 'datetime',
            'delivered_at' => 'datetime',
        ];
    }

    /**
     * Generate a unique order number.
     */
    public static function generateOrderNumber()
    {
        $prefix = 'OR';
        $timestamp = now()->format('ymd');
        $random = strtoupper(substr(uniqid(), -5));
        return "{$prefix}{$timestamp}{$random}";
    }
}
