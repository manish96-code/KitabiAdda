<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;

class Book extends Model
{
    protected $fillable = [
        'seller_id',
        'category_id',
        'title',
        'slug',
        'author_id',
        'isbn_10',
        'isbn_13',
        'publisher',
        'edition',
        'language',
        'condition',
        'pages',
        'publication_year',
        'mrp',
        'selling_price',
        'stock',
        'description',
        'weight',
        'length',
        'breadth',
        'height',
        'status',
        'is_featured',
    ];

    public function seller()
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    public function author()
    {
        return $this->belongsTo(Author::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }


    public function images()
    {
        return $this->hasMany(BookImage::class);
    }

    public function getCoverImagePath()
    {
        $cover = $this->images()->where('is_cover', true)->first();
        if ($cover) {
            if (str_starts_with($cover->image_path, 'http://') || str_starts_with($cover->image_path, 'https://')) {
                return $cover->image_path;
            }
            return asset('storage/' . $cover->image_path);
        }

        return asset('images/book_placeholder.png');
    }

    public function scopeForCustomer($query)
    {
        return $query->where('status', 'active')
            ->whereHas('seller.seller', function ($q) {
                $q->where('status', 'approved');
            });
    }

    /**
     * Get the selling price dynamically applying active global discount.
     *
     * @param  mixed  $value
     * @return float
     */
    public function getSellingPriceAttribute($value)
    {
        $value = (float) $value;

        // If request is from seller or admin routes, return the raw value
        if (request()->is('seller/*') || request()->is('seller') || request()->is('admin/*') || request()->is('admin')) {
            return $value;
        }

        $globalDiscount = (float) Setting::get('global_discount', 0.00);
        $startsAt = Setting::get('global_discount_starts_at');
        $expiresAt = Setting::get('global_discount_expires_at');

        $isDiscountActive = $globalDiscount > 0;
        
        if ($isDiscountActive && $startsAt) {
            $isDiscountActive = now()->gte(Carbon::parse($startsAt));
        }
        
        if ($isDiscountActive && $expiresAt) {
            $isDiscountActive = now()->lte(Carbon::parse($expiresAt));
        }

        if ($isDiscountActive) {
            return (float) round($value * (1 - $globalDiscount / 100), 2);
        }

        return $value;
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }
}
