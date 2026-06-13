<?php

namespace App\Services;

use App\Models\Rider;
use App\Models\User;
use Illuminate\Http\Request;

class RiderProfileService
{
    /**
     * Validate and update a rider's profile (user + rider tables).
     * Used by both RiderController (self-update) and AdminController (admin edit).
     */
    public function update(Request $request, User $user, Rider $rider): void
    {
        $data = $request->validate([
            'name'               => 'required|string|min:3|max:50',
            'mobile'             => 'required|numeric|digits:10|unique:users,mobile,' . $user->id,
            'vehicle_type'       => 'required|in:bike,scooter,cycle',
            'vehicle_number'     => 'nullable|string|max:20',
            'driving_license_no' => 'required|string|max:20|unique:riders,driving_license_no,' . $rider->id,
            'aadhaar_no'         => 'required|numeric|digits:12|unique:riders,aadhaar_no,' . $rider->id,
            'address'            => 'required|string|min:5|max:255',
            'city'               => 'required|string|min:2|max:100',
            'state'              => 'required|string|min:2|max:100',
            'pincode'            => 'required|string|size:6|regex:/^[1-9][0-9]{5}$/',
        ]);

        $user->update([
            'name'   => $data['name'],
            'mobile' => $data['mobile'],
        ]);

        $rider->update([
            'vehicle_type'       => $data['vehicle_type'],
            'vehicle_number'     => $data['vehicle_number'] ?? null,
            'driving_license_no' => $data['driving_license_no'],
            'aadhaar_no'         => $data['aadhaar_no'],
            'address'            => $data['address'],
            'city'               => $data['city'],
            'state'              => $data['state'],
            'pincode'            => $data['pincode'],
        ]);
    }
}
