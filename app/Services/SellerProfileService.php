<?php

namespace App\Services;

use App\Models\Seller;
use App\Models\User;
use Illuminate\Http\Request;

class SellerProfileService
{
    /**
     * Validate and update a seller's profile (user + seller tables).
     * Used by both SellerController and AdminController.
     */
    public function update(Request $request, User $user, Seller $seller): void
    {
        $data = $request->validate([
            'name' => 'required|string|min:3|max:25|regex:/^[a-zA-Z\s]+$/',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'mobile' => 'required|numeric|regex:/^[6-9][0-9]{9}$/|unique:users,mobile,' . $user->id,
            'shop_name' => 'required|string|min:3|max:50',
            'address' => 'required|string|min:5|max:255',
            'city' => 'required|string|min:2|max:100',
            'state' => 'required|string|min:2|max:100',
            'pincode' => 'required|string|size:6|regex:/^[1-9][0-9]{5}$/',
            'bank_name' => 'nullable|string|max:100',
            'account_holder_name' => 'nullable|string|max:100',
            'bank_account' => 'nullable|string|max:20',
            'ifsc_code' => 'nullable|string|max:11',
        ]);

        $user->update([
            'name' => $data['name'],
            'email' => $data['email'],
            'mobile' => $data['mobile'],
        ]);

        $seller->update([
            'shop_name' => $data['shop_name'],
            'address' => $data['address'],
            'city' => $data['city'],
            'state' => $data['state'],
            'pincode' => $data['pincode'],
            'bank_name' => $data['bank_name'],
            'account_holder_name' => $data['account_holder_name'],
            'bank_account' => $data['bank_account'],
            'ifsc_code' => $data['ifsc_code'],
        ]);
    }
}
