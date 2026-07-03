<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;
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
        'coins_redeemed',
        'coins_discount',
    ];

    // Get the user that owns the order.
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Get the rider assigned to the order.
    public function rider()
    {
        return $this->belongsTo(Rider::class);
    }

    // Get the items for the order.
    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    // Get the payment associated with the order.
    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class);
    }

    // Get the rider review associated with the order.
    public function riderReview(): HasOne
    {
        return $this->hasOne(RiderReview::class);
    }

    // Get the coin transactions associated with the order.
    public function coinTransactions(): HasMany
    {
        return $this->hasMany(CoinTransaction::class);
    }

    // Get all rider assignment events for this order.
    public function assignments()
    {
        return $this->hasMany(RiderAssignment::class)->orderBy('created_at');
    }

    // Get all status logs for this order.
    public function statusLogs()
    {
        return $this->hasMany(OrderStatusLog::class)->orderBy('created_at', 'desc');
    }

    // The "booted" method of the model.
    protected static function booted()
    {
        // Log initial order status on creation
        static::created(fn ($order) => $order->logStatus("Order created with initial status: {$order->status}"));

        // Log order status updates
        static::updated(function ($order) {
            if ($order->wasChanged('status')) {
                $oldStatus = $order->getOriginal('status');
                $newStatus = $order->status;
                
                $order->logStatus("Status changed from {$oldStatus} to {$newStatus}.");
            }
        });
    }

    // get return requests
    public function returnRequests(): HasMany
    {
        return $this->hasMany(ReturnRequest::class);
    }

    // Create an order status log entry.
    public function logStatus(string $notes): void
    {
        $this->statusLogs()->create([
            'status' => $this->status,
            'performed_by' => auth()->id(),
            'notes' => $notes,
        ]);
    }

    // Check if all order items have been picked up from their sellers.
    public function isPickupComplete(): bool
    {
        return $this->items()->whereNull('picked_up_at')->count() === 0;
    }

    // Cast attributes to native types.
    protected function casts(): array
    {
        return [
            'shipping_address'       => 'array',
            'delivery_otp_expires_at' => 'datetime',
            'delivered_at'           => 'datetime',
        ];
    }

    // Generate a unique order number.
    public static function generateOrderNumber()
    {
        $prefix = 'OR';
        $timestamp = now()->format('ymd');
        $random = strtoupper(substr(uniqid(), -5));
        return "{$prefix}{$timestamp}{$random}";
    }
}
