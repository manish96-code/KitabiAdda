<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReturnStatusHistory extends Model
{
    protected $table = 'return_status_history';

    protected $fillable = [
        'return_request_id',
        'status',
        'changed_by',
        'remarks',
    ];

    public function returnRequest(): BelongsTo
    {
        return $this->belongsTo(ReturnRequest::class);
    }

    public function performer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
