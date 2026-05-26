<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    protected $fillable = [
        'coupon_code',
        'type',
        'value',
        'min_order_amount',
        'max_discount_amount',
        'is_active',
        'start_date',
        'end_date',
        'usage_limit',
        'used_count'
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'value' => 'decimal:2',
        'min_order_amount' => 'decimal:2',
        'max_discount_amount' => 'decimal:2',
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'usage_limit' => 'integer',
        'used_count' => 'integer'
    ];

    /**
     * Check if the coupon is currently valid.
     */
    public function isValid()
    {
        if (!$this->is_active) {
            return false;
        }

        $now = now();

        if ($this->start_date && $this->start_date->isFuture()) {
            return false;
        }

        if ($this->end_date && $this->end_date->isPast()) {
            return false;
        }

        if ($this->usage_limit !== null && $this->used_count >= $this->usage_limit) {
            return false;
        }

        return true;
    }

    /**
     * Calculate discount amount for a given order total.
     */
    public function calculateDiscount($total)
    {
        if (!$this->isValid()) {
            return 0;
        }

        if ($this->min_order_amount && $total < $this->min_order_amount) {
            return 0;
        }

        $discount = 0;

        if ($this->type === 'fixed') {
            $discount = (float) $this->value;
        } elseif ($this->type === 'percent') {
            $discount = ($total * (float) $this->value) / 100;

            $maxDiscount = (float) $this->max_discount_amount;
            if ($maxDiscount > 0 && $discount > $maxDiscount) {
                $discount = $maxDiscount;
            }
        }

        return min($discount, $total);
    }
}
