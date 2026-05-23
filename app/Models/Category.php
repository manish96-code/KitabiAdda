<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    protected $fillable = ['name', 'slug'];

    /**
     * Get the books associated with this category.
     */
    public function books()
    {
        return $this->hasMany(Book::class);
    }
}
