<?php

namespace App\Services;

use App\Jobs\UploadImageToCloudJob;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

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
            $file = $request->file('profile_image');
            
            // Read file and convert to base64
            $base64 = base64_encode(file_get_contents($file->getRealPath()));
            $dataUri = 'data:' . $file->getMimeType() . ';base64,' . $base64;

            // Generate cloud file name
            $originalName = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
            $fileName = Str::slug($originalName) . '-' . time() . '.' . $file->getClientOriginalExtension();

            // Dispatch background cloud upload job
            UploadImageToCloudJob::dispatch(
                User::class,
                $user->id,
                'profile_image',
                $dataUri,
                $fileName,
                '/customers/profile_images'
            );
        }

        $user->update($updateData);
    }
}
