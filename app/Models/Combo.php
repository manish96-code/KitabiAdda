<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Combo extends Model
{
    use HasFactory;

    protected $fillable = [
        'seller_id',
        'title',
        'description',
        'price',
        'status',
    ];

    /**
     * Get the seller user that owns this combo.
     */
    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    /**
     * Get the books in this combo.
     */
    public function books(): BelongsToMany
    {
        return $this->belongsToMany(Book::class, 'combo_book')->withTimestamps();
    }

    /**
     * Scope active combos from approved sellers.
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active')
            ->whereHas('seller.seller', function ($q) {
                $q->where('status', 'approved');
            });
    }

    /**
     * Calculate virtual stock (minimum stock of individual books).
     */
    public function getStock(): int
    {
        if ($this->books->isEmpty()) {
            return 0;
        }
        return $this->books->min('stock') ?? 0;
    }
}
