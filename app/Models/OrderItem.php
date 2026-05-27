<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderItem extends Model
{
    protected $fillable = [
        'order_id',
        'book_id',
        'title',
        'author',
        'mrp',
        'selling_price',
        'quantity',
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
}
