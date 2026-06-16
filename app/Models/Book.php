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

    /**
     * Get the seller user that owns this book.
     */
    public function seller()
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    /**
     * Get the category that this book belongs to.
     */
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Get the images associated with this book.
     */
    public function images()
    {
        return $this->hasMany(BookImage::class);
    }

    /**
     * Helper to get the primary cover image path.
     */
    public function getCoverImagePath()
    {
        $cover = $this->images()->where('is_cover', true)->first();
        if ($cover) {
            if (str_starts_with($cover->image_path, 'http://') || str_starts_with($cover->image_path, 'https://')) {
                return $cover->image_path;
            }
            return asset('storage/' . $cover->image_path);
        }
        
        // Fallback to a placeholder
        return asset('images/book_placeholder.png');
    }

    /**
     * Scope a query to only include books from approved sellers.
     */
    public function scopeForCustomer($query)
    {
        return $query->where('status', 'active')
            ->whereHas('seller.seller', function ($q) {
                $q->where('status', 'approved');
            });
    }

    /**
     * Get the combos this book is part of.
     */
    public function combos()
    {
        return $this->belongsToMany(Combo::class, 'combo_book')->withTimestamps();
    }
}
