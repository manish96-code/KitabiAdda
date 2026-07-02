<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;

class Book extends Model
{
    protected $with = ['variants'];

    protected $appends = ['selling_price', 'mrp', 'stock'];

    protected $fillable = [
        'seller_id',
        'category_id',
        'title',
        'slug',
        'author_id',
        'publisher',
        'edition',
        'language',
        'condition',
        'description',
        'publication_year',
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

    public function variants()
    {
        return $this->hasMany(BookVariant::class);
    }

    // Get the lowest selling price from active formats
    public function getSellingPriceAttribute()
    {
        $activeVariants = $this->variants->where('status', 'active');
        if ($activeVariants->isEmpty()) {
            return 0.0;
        }
        return (float) $activeVariants->min('selling_price');
    }

    // Get MRP of the cheapest variant
    public function getMrpAttribute()
    {
        $activeVariants = $this->variants->where('status', 'active');
        if ($activeVariants->isEmpty()) {
            return 0.0;
        }
        $cheapest = $activeVariants->sortBy('selling_price')->first();
        return (float) ($cheapest->mrp ?? $cheapest->selling_price);
    }

    // Get total stock of all physical variants
    public function getStockAttribute()
    {
        $activeVariants = $this->variants->where('status', 'active');
        if ($activeVariants->isEmpty()) {
            return 0;
        }
        $physicalVariants = $activeVariants->filter(fn($v) => !$v->isDigital());
        if ($physicalVariants->isEmpty() && $activeVariants->count() > 0) {
            // Digital formats have unlimited stock
            return 9999;
        }
        return (int) $physicalVariants->sum('stock');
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
        $approvedSellerIds = once(function () {
            return Seller::where('status', 'approved')
                ->pluck('user_id')
                ->toArray();
        });

        return $query->where('status', 'active')
            ->whereIn('seller_id', $approvedSellerIds);
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }
}
