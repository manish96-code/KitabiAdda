<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CustomerProfileService
{
    /**
     * Validate and update a customer's profile.
     * Used by both CustomerController and AdminController.
     *
     * @param bool $handleImage  Whether to handle profile image upload (customer only).
     */
    public function update(Request $request, User $user, bool $handleImage = false): void
    {
        $rules = [
            'name' => 'required|string|min:2|max:50|regex:/^[a-zA-Z\s]+$/',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'mobile' => 'nullable|numeric|regex:/^[6-9][0-9]{9}$/|unique:users,mobile,' . $user->id,
            'gender' => 'nullable|in:male,female,other',
            'dob' => 'nullable|date|before:today',
        ];

        if ($handleImage) {
            $rules['profile_image'] = 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048';
        }

        $data = $request->validate($rules);

        $updateData = [
            'name' => $data['name'],
            'email' => $data['email'],
            'mobile' => $data['mobile'] ?? null,
            'gender' => $data['gender'] ?? null,
            'dob' => $data['dob'] ?? null,
        ];

        if ($handleImage && $request->hasFile('profile_image')) {
            if ($user->profile_image) {
                Storage::disk('public')->delete($user->profile_image);
            }
            $updateData['profile_image'] = $request->file('profile_image')->store('profile_images', 'public');
        }

        $user->update($updateData);
    }
}
