<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Seller extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'shop_name',
        'gst_number',
        'gst_photo',
        'address',
        'city',
        'state',
        'pincode',
        'status',
        'bank_name',
        'account_holder_name',
        'bank_account',
        'ifsc_code',
    ];

    /**
     * Get the user that owns this seller profile.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
