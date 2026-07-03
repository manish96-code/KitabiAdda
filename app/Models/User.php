<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'mobile', 'gender', 'profile_image', 'dob', 'password', 'role', 'account_status', 'wallet_balance'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    use HasFactory, Notifiable;

    // casts attributes
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // get seller profile
    public function seller(): HasOne
    {
        return $this->hasOne(Seller::class);
    }

    // get rider profile
    public function rider(): HasOne
    {
        return $this->hasOne(Rider::class);
    }

    // get cart
    public function cart(): HasOne
    {
        return $this->hasOne(Cart::class);
    }

    // get addresses
    public function addresses(): HasMany
    {
        return $this->hasMany(Address::class);
    }

    // get orders
    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    // get wishlisted books
    public function wishlistedBooks(): BelongsToMany
    {
        return $this->belongsToMany(Book::class, 'wishlists')->withTimestamps();
    }

    // get coin transactions
    public function coinTransactions(): HasMany
    {
        return $this->hasMany(CoinTransaction::class)->latest();
    }

    // get return requests
    public function returnRequests(): HasMany
    {
        return $this->hasMany(ReturnRequest::class);
    }

    // get refunds
    public function refunds(): HasMany
    {
        return $this->hasMany(Refund::class);
    }
}
