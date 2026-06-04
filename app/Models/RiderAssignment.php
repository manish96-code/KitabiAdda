<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RiderAssignment extends Model
{
    protected $fillable = [
        'rider_id',
        'order_id',
        'action',
        'performed_by',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    /**
     * The rider who performed this action.
     */
    public function rider()
    {
        return $this->belongsTo(Rider::class);
    }

    /**
     * The order this assignment belongs to.
     */
    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    /**
     * The user (admin or rider user) who triggered this action.
     */
    public function performer()
    {
        return $this->belongsTo(User::class, 'performed_by');
    }
}
