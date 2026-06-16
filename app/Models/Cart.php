<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Cart extends Model
{
    protected $fillable = ['user_id'];

    // get user that owns cart
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // get items in cart
    public function items()
    {
        return $this->hasMany(CartItem::class);
    }

    // calculate subtotal
    public function getSubtotal()
    {
        $subtotal = 0;
        foreach ($this->items as $item) {
            if ($item->book) {
                $subtotal += $item->book->selling_price * $item->quantity;
            } elseif ($item->combo) {
                $subtotal += $item->combo->price * $item->quantity;
            }
        }
        return $subtotal;
    }

    // calculate total MRP
    public function getMrpTotal()
    {
        $mrpTotal = 0;
        foreach ($this->items as $item) {
            if ($item->book) {
                $mrp = $item->book->mrp ?? $item->book->selling_price;
                $mrpTotal += $mrp * $item->quantity;
            } elseif ($item->combo) {
                $comboMrp = $item->combo->books->sum(function ($b) {
                    return $b->mrp ?? $b->selling_price;
                });
                $mrpTotal += $comboMrp * $item->quantity;
            }
        }
        return $mrpTotal;
    }
}
