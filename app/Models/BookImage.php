<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BookImage extends Model
{
    protected $fillable = ['book_id', 'image_path', 'imagekit_id', 'is_cover'];

    /**
     * Get the book that this image belongs to.
     */
    public function book()
    {
        return $this->belongsTo(Book::class);
    }
}
