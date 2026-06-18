<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Book extends Model
{
    protected $fillable = [
        'seller_id',
        'category_id',
        'title',
        'slug',
        'author',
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

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }
}
