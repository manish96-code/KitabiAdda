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
            if ($item->variant) {
                $subtotal += $item->variant->selling_price * $item->quantity;
            }
        }
        return $subtotal;
    }

    // calculate total MRP
    public function getMrpTotal()
    {
        $mrpTotal = 0;
        foreach ($this->items as $item) {
            if ($item->variant) {
                $mrp = $item->variant->mrp ?? $item->variant->selling_price;
                $mrpTotal += $mrp * $item->quantity;
            }
        }
        return $mrpTotal;
    }
}
