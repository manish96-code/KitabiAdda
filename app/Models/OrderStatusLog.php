<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderStatusLog extends Model
{
    protected $fillable = [
        'order_id',
        'status',
        'performed_by',
        'notes',
    ];

    
    // Get the order that owns this log entry.
    
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    
    // Get the user who performed the status update.
    
    public function performer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'performed_by');
    }
}
