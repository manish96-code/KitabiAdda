<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password Reset OTP - KitabiAdda</title>
    <style>
        /* Responsive styles for mobile clients */
        @media only screen and (max-width: 600px) {
            .container {
                width: 100% !important;
                border-radius: 0 !important;
                border-left: none !important;
                border-right: none !important;
            }
            .content-padding {
                padding: 24px 20px !important;
            }
            .otp-code {
                font-size: 32px !important;
                letter-spacing: 0.15em !important;
            }
        }
    </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #334155; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;">
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; padding: 40px 0;">
        <tr>
            <td align="center">
                <table border="0" cellpadding="0" cellspacing="0" width="540" class="container" style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);">
                    
                    <!-- Header Logo -->
                    <tr>
                        <td align="center" style="padding: 30px 40px 20px; border-bottom: 1px solid #f1f5f9;">
                            <div style="font-size: 26px; font-weight: 800; color: #1e293b; letter-spacing: -0.025em;">
                                Kitabi<span style="color: #4f46e5;">Adda</span>
                            </div>
                        </td>
                    </tr>

                    <!-- Body Content -->
                    <tr>
                        <td class="content-padding" style="padding: 40px 40px 30px;">
                            <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin: 0 0 12px 0; line-height: 1.3;">
                                Reset your password
                            </h2>
                            <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 24px 0;">
                                We received a request to reset the password for your account. Please use the verification code below to complete the request:
                            </p>

                            <!-- OTP Box Display -->
                            <div style="background-color: #f8fafc; border: 2px dashed #cbd5e1; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0;">
                                <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #64748b; margin-bottom: 8px;">
                                    Verification Code
                                </div>
                                <div class="otp-code" style="font-size: 38px; font-weight: 800; letter-spacing: 0.2em; color: #4f46e5; margin: 0;">
                                    {{ $otp }}
                                </div>
                            </div>

                            <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 20px 0;">
                                This code is only valid for <strong>15 minutes</strong>. If you did not request this, you can safely ignore this email and your password will remain unchanged.
                            </p>
                        </td>
                    </tr>

                    <!-- Footer Details -->
                    <tr>
                        <td align="center" style="padding: 30px 40px; background-color: #f8fafc; border-top: 1px solid #f1f5f9;">
                            <p style="font-size: 12px; color: #94a3b8; line-height: 1.6; margin: 0 0 6px 0;">
                                This email was sent to {{ $email }}.
                            </p>
                            <p style="font-size: 12px; color: #94a3b8; line-height: 1.6; margin: 0;">
                                &copy; {{ date('Y') }} KitabiAdda. All rights reserved.
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
