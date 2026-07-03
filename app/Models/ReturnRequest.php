<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class ReturnRequest extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'order_id',
        'user_id',
        'status',
        'refund_method',
        'bank_details',
        'admin_remarks',
    ];

    protected $casts = [
        'bank_details' => 'array',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(ReturnRequestItem::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ReturnImage::class);
    }

    public function pickup(): HasOne
    {
        return $this->hasOne(ReturnPickup::class);
    }

    public function refund(): HasOne
    {
        return $this->hasOne(Refund::class);
    }

    public function statusHistory(): HasMany
    {
        return $this->hasMany(ReturnStatusHistory::class)->orderBy('created_at', 'desc');
    }
}
