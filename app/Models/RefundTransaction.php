<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RefundTransaction extends Model
{
    protected $fillable = [
        'refund_id',
        'transaction_id',
        'gateway',
        'amount',
        'status',
        'payload',
    ];

    protected $casts = [
        'payload' => 'array',
    ];

    public function refund(): BelongsTo
    {
        return $this->belongsTo(Refund::class);
    }
}
