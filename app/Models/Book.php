<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Book extends Model
{
    protected $fillable = [
        'seller_id',
        'category_id',
        'title',
        'author',
        'mrp',
        'selling_price',
        'stock',
        'description',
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
            return asset('storage/' . $cover->image_path);
        }
        
        // Fallback to a placeholder
        return asset('images/book_placeholder.png');
    }
}
