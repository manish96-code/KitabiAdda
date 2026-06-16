<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderItem extends Model
{
    protected $fillable = [
        'order_id',
        'book_id',
        'combo_id',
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

    /**
     * Get the order that owns this item.
     */
    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    /**
     * Get the book associated with this item.
     */
    public function book()
    {
        return $this->belongsTo(Book::class);
    }

    /**
     * Get the combo associated with this item.
     */
    public function combo()
    {
        return $this->belongsTo(Combo::class);
    }

    /**
     * Cast attributes to native types.
     */
    protected function casts(): array
    {
        return [
            'book_details' => 'array',
            'picked_up_at' => 'datetime',
            'payout_requested_at' => 'datetime',
            'payout_paid_at' => 'datetime',
        ];
    }

    /**
     * Scope query to order items belonging to a specific seller.
     */
    public function scopeForSeller($query, $sellerId)
    {
        return $query->where(function ($q) use ($sellerId) {
            $q->whereHas('book', function ($b) use ($sellerId) {
                $b->where('seller_id', $sellerId);
            })->orWhereHas('combo', function ($c) use ($sellerId) {
                $c->where('seller_id', $sellerId);
            });
        });
    }
}
