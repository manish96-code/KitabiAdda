<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'order_number',
        'user_id',
        'receiver_name',
        'receiver_phone',
        'address_line_1',
        'address_line_2',
        'city',
        'state',
        'pincode',
        'subtotal',
        'discount',
        'coupon_discount',
        'coupon_code',
        'shipping',
        'total',
        'payment_method',
        'payment_status',
        'status',
        'notes',
    ];

    /**
     * Get the user that owns the order.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the items for the order.
     */
    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    /**
     * Generate a unique order number.
     */
    public static function generateOrderNumber()
    {
        $prefix = 'KA';
        $timestamp = now()->format('ymd');
        $random = strtoupper(substr(uniqid(), -5));
        return "{$prefix}{$timestamp}{$random}";
    }
}
