<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;

class OrderItem extends Model
{
    protected $fillable = [
        'order_id',
        'book_id',
        'book_variant_id',
        'title',
        'author',
        'mrp',
        'selling_price',
        'quantity',
        'total_price',
        'admin_commission_percent',
        'admin_commission_amount',
        'seller_earning',
        'book_details',
        'picked_up_at',
        'payout_status',
        'payout_requested_at',
        'payout_paid_at',
    ];

    // Get the parent order details
    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    // Get the associated book
    public function book()
    {
        return $this->belongsTo(Book::class);
    }

    // Get the associated book variant
    public function variant()
    {
        return $this->belongsTo(BookVariant::class, 'book_variant_id');
    }

    // Get the associated return request item
    public function returnRequestItem(): HasOne
    {
        return $this->hasOne(ReturnRequestItem::class, 'order_item_id');
    }

    // Cast attributes to native types
    protected function casts(): array
    {
        return [
            'book_details' => 'array',
            'picked_up_at' => 'datetime',
            'payout_requested_at' => 'datetime',
            'payout_paid_at' => 'datetime',
        ];
    }
}
