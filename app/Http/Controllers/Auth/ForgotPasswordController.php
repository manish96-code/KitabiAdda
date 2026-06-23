<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Notifications\PasswordResetOtpNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Response;

class ForgotPasswordController extends Controller
{
    /**
     * Show the forgot password link request form.
     */
    public function showLinkRequestForm(): Response
    {
        return inertia('auth/ForgotPassword');
    }

    /**
     * Send a reset OTP to the given user's email.
     */
    public function sendResetOtpEmail(Request $request): RedirectResponse
    {
        $request->validate([
            'email' => 'required|email|exists:users,email',
        ], [
            'email.exists' => 'This email is not registered with us.',
        ]);

        $otp = (string) mt_rand(100000, 999999);

        // Delete any existing reset token/OTP for this email
        DB::table('password_reset_tokens')->where('email', $request->email)->delete();

        // Save new OTP
        DB::table('password_reset_tokens')->insert([
            'email' => $request->email,
            'token' => $otp,
            'created_at' => now(),
        ]);

        // Send OTP to user
        $user = User::where('email', $request->email)->first();
        if ($user) {
            $user->notify(new PasswordResetOtpNotification($otp));
            Log::info("Password Reset OTP for {$request->email}: {$otp}");
        }

        session(['reset_email' => $request->email]);

        $msg = 'An OTP has been sent to your email address.';

        return redirect()->route('password.reset', ['email' => $request->email])
            ->with('success', $msg);
    }

    /**
     * Show the password reset form.
     */
    public function showResetForm(Request $request): Response
    {
        return inertia('auth/ResetPassword', [
            'email' => $request->query('email', ''),
            'otp' => $request->query('otp', ''),
        ]);
    }

    /**
     * Reset the user's password using the OTP.
     */
    public function resetPassword(Request $request): RedirectResponse
    {
        if ($request->email !== session('reset_email')) {
            throw ValidationException::withMessages([
                'email' => 'Security check failed. Email mismatch.',
            ]);
        }

        $request->validate([
            'email' => 'required|email|exists:users,email',
            'otp' => 'required|string|size:6',
            'password' => 'required|min:6|max:16',
            'password_confirmation' => 'required|same:password',
        ], [
            'email.exists' => 'This email is not registered with us.',
            'password_confirmation.same' => 'Passwords do not match.',
            'password_confirmation.required' => 'Confirm password is required.',
        ]);

        $tokenRecord = DB::table('password_reset_tokens')
            ->where('email', $request->email)
            ->first();

        if (! $tokenRecord) {
            throw ValidationException::withMessages([
                'otp' => 'Invalid OTP or password reset session expired.',
            ]);
        }

        // Check if OTP is expired (15 minutes limit)
        if (now()->diffInMinutes($tokenRecord->created_at) > 15) {
            DB::table('password_reset_tokens')->where('email', $request->email)->delete();
            throw ValidationException::withMessages([
                'otp' => 'OTP has expired. Please request a new one.',
            ]);
        }

        // Verify OTP
        if ($request->otp !== $tokenRecord->token) {
            throw ValidationException::withMessages([
                'otp' => 'Invalid OTP. Please check and try again.',
            ]);
        }

        // Reset password
        $user = User::where('email', $request->email)->first();
        if ($user) {
            $user->update([
                'password' => $request->password,
            ]);

            // Clear the OTP token & session
            DB::table('password_reset_tokens')->where('email', $request->email)->delete();
            session()->forget('reset_email');
        }

        return redirect()->route('login')->with('success', 'Your password has been reset successfully! You can now sign in.');
    }
}
