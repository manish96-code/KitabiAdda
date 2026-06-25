<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BookVariant extends Model
{
    protected $fillable = [
        'book_id',
        'format',
        'mrp',
        'selling_price',
        'stock',
        'isbn_10',
        'isbn_13',
        'pages',
        'weight',
        'length',
        'breadth',
        'height',
        'file_path',
        'file_id',
        'status',
    ];

    // Get the parent book details
    public function book()
    {
        return $this->belongsTo(Book::class);
    }

    // Check if the format is digital
    public function isDigital(): bool
    {
        return in_array(strtolower($this->format), ['ebook', 'audiobook']);
    }

    // Get price with active discount applied
    public function getSellingPriceAttribute($value)
    {
        $value = (float) $value;

        // Show original price for seller and admin
        if (request()->is('seller/*') || request()->is('seller') || request()->is('admin/*') || request()->is('admin')) {
            return $value;
        }

        $globalDiscount = (float) Setting::get('global_discount', 0.00);
        $startsAt = Setting::get('global_discount_starts_at');
        $expiresAt = Setting::get('global_discount_expires_at');

        $isDiscountActive = $globalDiscount > 0;
        
        if ($isDiscountActive && $startsAt) {
            $isDiscountActive = now()->gte(\Carbon\Carbon::parse($startsAt));
        }
        
        if ($isDiscountActive && $expiresAt) {
            $isDiscountActive = now()->lte(\Carbon\Carbon::parse($expiresAt));
        }

        if ($isDiscountActive) {
            return (float) round($value * (1 - $globalDiscount / 100), 2);
        }

        return $value;
    }
}
