<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'parent_id',
        'is_active',
    ];

    public function books(){
        return $this->hasMany(Book::class);
    }

    public function parent() {
        return $this->belongsTo(Category::class, 'parent_id');
    }

    public function subcategories(){
        return $this->hasMany(Category::class, 'parent_id');
    }
}
