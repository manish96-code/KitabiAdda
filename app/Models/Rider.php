<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Model;

class Rider extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'vehicle_type',
        'vehicle_number',
        'driving_license_no',
        'aadhaar_no',
        'dl_photo_front',
        'dl_photo_back',
        'aadhaar_photo_front',
        'aadhaar_photo_back',
        'address',
        'city',
        'state',
        'pincode',
        'status',
        'is_online',
    ];

    protected $casts = [
        'is_online' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(RiderReview::class);
    }

    public function returnPickups(): HasMany
    {
        return $this->hasMany(ReturnPickup::class, 'rider_id');
    }

    public function getCurrentStep(): int
    {
        if (empty($this->vehicle_type) || empty($this->driving_license_no) || empty($this->aadhaar_no)) {
            return 2;
        }

        if (empty($this->address) || empty($this->pincode)) {
            return 3;
        }

        return 4;
    }
}

