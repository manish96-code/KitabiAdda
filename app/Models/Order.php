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
        'delivery_otp',
        'delivery_otp_expires_at',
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
        'shiprocket_order_id',
        'shiprocket_shipment_id',
        'awb_code',
        'courier_name',
        'global_offer_discount',
        'global_offer_name',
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
     * Get all rider assignment events for this order.
     */
    public function assignments()
    {
        return $this->hasMany(RiderAssignment::class)->orderBy('created_at');
    }

    /**
     * Get all status logs for this order.
     */
    public function statusLogs()
    {
        return $this->hasMany(OrderStatusLog::class)->orderBy('created_at', 'desc');
    }

    /**
     * The "booted" method of the model.
     */
    protected static function booted()
    {
        // Log initial order status on creation
        static::created(function ($order) {
            $order->statusLogs()->create([
                'status' => $order->status,
                'performed_by' => auth()->id(),
                'notes' => 'Order created with initial status: ' . $order->status,
            ]);
        });

        // Log order status updates
        static::updating(function ($order) {
            if ($order->isDirty('status')) {
                $oldStatus = $order->getOriginal('status');
                $newStatus = $order->status;
                
                $order->statusLogs()->create([
                    'status' => $newStatus,
                    'performed_by' => auth()->id(),
                    'notes' => "Status changed from {$oldStatus} to {$newStatus}.",
                ]);
            }
        });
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
            'shipping_address'       => 'array',
            'delivery_otp_expires_at' => 'datetime',
            'delivered_at'           => 'datetime',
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
