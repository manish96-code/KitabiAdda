<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CartItem extends Model
{
    protected $fillable = ['cart_id', 'book_id', 'combo_id', 'quantity'];

    // get cart that owns item
    public function cart()
    {
        return $this->belongsTo(Cart::class);
    }

    // get book associated with item
    public function book()
    {
        return $this->belongsTo(Book::class)->forCustomer();
    }

    // get combo associated with item
    public function combo()
    {
        return $this->belongsTo(Combo::class);
    }
}
