<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BookReview extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'book_id',
        'rating',
        'comment',
    ];

    // Get the user who left the review.
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Get the book that was reviewed.
    public function book(): BelongsTo
    {
        return $this->belongsTo(Book::class);
    }
}
