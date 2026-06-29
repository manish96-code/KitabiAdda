<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to KitabiAdda</title>
    <style>
        /* Responsive styling for smaller screens */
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
            .button-container {
                width: 100% !important;
                display: block !important;
            }
            .btn {
                display: block !important;
                text-align: center !important;
                padding: 14px 20px !important;
            }
        }
    </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #334155; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;">
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; padding: 40px 0;">
        <tr>
            <td align="center">
                <table border="0" cellpadding="0" cellspacing="0" width="600" class="container" style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);">
                    
                    <!-- Header -->
                    <tr>
                        <td align="center" style="padding: 30px 40px 20px; border-bottom: 1px solid #f1f5f9;">
                            <div style="font-size: 28px; font-weight: 800; color: #1e293b; letter-spacing: -0.025em;">
                                Kitabi<span style="color: #4f46e5;">Adda</span>
                            </div>
                        </td>
                    </tr>

                    <!-- Body Content -->
                    <tr>
                        <td class="content-padding" style="padding: 40px 40px 30px;">
                            <h1 style="font-size: 22px; font-weight: 700; color: #0f172a; margin: 0 0 12px 0; line-height: 1.3;">
                                Welcome to KitabiAdda, {{ ucwords($name) }}!
                            </h1>
                            <p style="font-size: 15px; line-height: 1.6; color: #475569; margin: 0 0 20px 0;">
                                Your premium literary and bookstore journey begins right here. We're thrilled to welcome you to our community.
                            </p>

                            @if ($role === 'customer')
                                <!-- Customer Box -->
                                <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
                                    <h3 style="font-size: 13px; font-weight: 700; color: #1e293b; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 0.05em;">
                                        What you can do now
                                    </h3>
                                    <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #475569; line-height: 1.7;">
                                        <li style="margin-bottom: 6px;">Browse thousands of hand-picked premium books.</li>
                                        <li style="margin-bottom: 6px;">Add titles to your cart and checkout with secure payments.</li>
                                        <li style="margin-bottom: 0;">Track order shipments, manage addresses, and save favorites to your wishlist.</li>
                                    </ul>
                                </div>

                                <p style="font-size: 15px; line-height: 1.6; color: #475569; margin: 0 0 24px 0;">
                                    Start exploring our catalog and discover your next great read.
                                </p>

                                <table border="0" cellpadding="0" cellspacing="0" class="button-container" style="margin: 0 auto 24px auto;">
                                    <tr>
                                        <td align="center" style="border-radius: 8px; background-color: #4f46e5;">
                                            <a href="{{ url('/') }}" class="btn" style="display: inline-block; font-size: 14px; font-weight: 600; color: #ffffff; text-decoration: none; padding: 12px 30px; border-radius: 8px; border: 1px solid #4f46e5; text-align: center;">
                                                Start Exploring Books
                                            </a>
                                        </td>
                                    </tr>
                                </table>

                            @elseif($role === 'seller')
                                <!-- Seller Box -->
                                <div style="background-color: #fefbeb; border: 1px solid #fef3c7; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
                                    <h3 style="font-size: 13px; font-weight: 700; color: #92400e; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 0.05em;">
                                        Seller Account Pending Review
                                    </h3>
                                    <p style="font-size: 14px; line-height: 1.6; color: #b45309; margin: 0;">
                                        We have received your seller account details. Our administrator team is currently reviewing your verification documents. We will notify you once approval is complete.
                                    </p>
                                </div>

                                <p style="font-size: 15px; line-height: 1.6; color: #475569; margin: 0 0 24px 0;">
                                    Upon approval, you'll be able to publish listings, manage catalogs, configure custom prices, and track seller earnings.
                                </p>

                                <table border="0" cellpadding="0" cellspacing="0" class="button-container" style="margin: 0 auto 24px auto;">
                                    <tr>
                                        <td align="center" style="border-radius: 8px; background-color: #4f46e5;">
                                            <a href="{{ route('seller.dashboard') }}" class="btn" style="display: inline-block; font-size: 14px; font-weight: 600; color: #ffffff; text-decoration: none; padding: 12px 30px; border-radius: 8px; border: 1px solid #4f46e5; text-align: center;">
                                                Go to Seller Dashboard
                                            </a>
                                        </td>
                                    </tr>
                                </table>

                            @elseif($role === 'rider')
                                <!-- Rider Box -->
                                <div style="background-color: #f0fdf4; border: 1px solid #dcfce7; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
                                    <h3 style="font-size: 13px; font-weight: 700; color: #166534; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 0.05em;">
                                        Rider Account Pending Review
                                    </h3>
                                    <p style="font-size: 14px; line-height: 1.6; color: #15803d; margin: 0;">
                                        Your rider profile registration has been submitted successfully. Once our operations team reviews and approves your account, you can start accepting delivery jobs.
                                    </p>
                                </div>

                                <table border="0" cellpadding="0" cellspacing="0" class="button-container" style="margin: 0 auto 24px auto;">
                                    <tr>
                                        <td align="center" style="border-radius: 8px; background-color: #4f46e5;">
                                            <a href="{{ route('rider.dashboard') }}" class="btn" style="display: inline-block; font-size: 14px; font-weight: 600; color: #ffffff; text-decoration: none; padding: 12px 30px; border-radius: 8px; border: 1px solid #4f46e5; text-align: center;">
                                                Go to Rider Dashboard
                                            </a>
                                        </td>
                                    </tr>
                                </table>
                            @endif

                            <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 30px 0 20px 0;">

                            <p style="font-size: 13px; color: #64748b; line-height: 1.5; margin: 0; text-align: center;">
                                Have questions or need assistance? Reply directly to this email and our support team will help you.
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td align="center" style="padding: 30px 40px; background-color: #f8fafc; border-top: 1px solid #f1f5f9;">
                            <p style="font-size: 12px; color: #94a3b8; line-height: 1.6; margin: 0 0 8px 0;">
                                &copy; {{ date('Y') }} KitabiAdda. All rights reserved.
                            </p>
                            <p style="font-size: 12px; color: #94a3b8; line-height: 1.6; margin: 0;">
                                KitabiAdda Bookstore &bull; support@kitabiadda.com
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
