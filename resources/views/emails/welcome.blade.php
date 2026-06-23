<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to KitabiAdda</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Libre+Baskerville:wght@700&display=swap');
        
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background-color: #f8fafc;
            color: #1e293b;
            margin: 0;
            padding: 0;
            -webkit-text-size-adjust: none;
            -ms-text-size-adjust: none;
        }
        
        .email-wrapper {
            width: 100%;
            background-color: #f8fafc;
            padding: 40px 0;
        }
        
        .email-content {
            max-width: 540px;
            margin: 0 auto;
            padding: 0 20px;
        }
        
        .brand-header {
            text-align: center;
            margin-bottom: 24px;
        }
        
        .brand-logo {
            font-family: 'Libre Baskerville', Georgia, serif;
            font-size: 26px;
            font-weight: bold;
            color: #0f172a;
            text-decoration: none;
        }
        
        .brand-accent {
            color: #4f46e5;
        }
        
        .email-card {
            background-color: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 40px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.02);
        }
        
        .greeting {
            font-size: 22px;
            font-weight: 800;
            color: #0f172a;
            margin-top: 0;
            margin-bottom: 16px;
            text-align: center;
        }
        
        .sub-greeting {
            font-size: 14px;
            color: #64748b;
            text-align: center;
            margin-top: -8px;
            margin-bottom: 24px;
        }
        
        .paragraph {
            font-size: 14px;
            line-height: 1.6;
            color: #475569;
            margin-top: 0;
            margin-bottom: 20px;
        }
        
        .role-section {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 20px;
            margin: 24px 0;
        }
        
        .role-title {
            font-size: 15px;
            font-weight: 700;
            color: #0f172a;
            margin-top: 0;
            margin-bottom: 8px;
        }
        
        .feature-list {
            margin: 0;
            padding-left: 20px;
        }
        
        .feature-item {
            font-size: 13.5px;
            color: #475569;
            margin-bottom: 8px;
            line-height: 1.5;
        }
        
        .cta-container {
            text-align: center;
            margin: 32px 0 16px 0;
        }
        
        .cta-button {
            display: inline-block;
            background-color: #4f46e5;
            color: #ffffff !important;
            font-size: 14px;
            font-weight: 700;
            text-decoration: none;
            padding: 14px 32px;
            border-radius: 8px;
            box-shadow: 0 4px 6px -1px rgba(79, 70, 229, 0.2), 0 2px 4px -1px rgba(79, 70, 229, 0.10);
            transition: background-color 0.2s;
        }
        
        .footer {
            text-align: center;
            margin-top: 32px;
        }
        
        .footer-text {
            font-size: 12px;
            color: #94a3b8;
            line-height: 1.5;
            margin: 0 0 8px 0;
        }
        
        .divider {
            border: 0;
            border-top: 1px solid #e2e8f0;
            margin: 24px 0;
        }
        
        @media only screen and (max-width: 600px) {
            .email-wrapper {
                padding: 24px 0 !important;
            }
            .email-content {
                padding: 0 16px !important;
            }
            .email-card {
                padding: 24px !important;
                border-radius: 8px !important;
            }
            .greeting {
                font-size: 19px !important;
                margin-bottom: 12px !important;
            }
            .paragraph {
                font-size: 13px !important;
                line-height: 1.5 !important;
                margin-bottom: 16px !important;
            }
            .role-section {
                padding: 16px !important;
                margin: 20px 0 !important;
            }
            .cta-button {
                padding: 12px 24px !important;
                font-size: 13.5px !important;
                width: 100%;
                box-sizing: border-box;
                text-align: center;
            }
            .footer {
                margin-top: 24px !important;
            }
        }
    </style>
</head>
<body>
    <div class="email-wrapper">
        <div class="email-content">
            <div class="brand-header">
                <span class="brand-logo">
                    Kitabi<span class="brand-accent">Adda</span>
                </span>
            </div>
            
            <div class="email-card">
                <h2 class="greeting">Welcome to KitabiAdda, {{ ucwords($name) }}! 🎉</h2>
                <div class="sub-greeting">Your reading journey begins here.</div>
                
                <p class="paragraph">
                    Thank you for creating an account with us. We are absolutely thrilled to welcome you to our community of book lovers, sellers, and readers.
                </p>
                
                @if($role === 'customer')
                    <div class="role-section">
                        <h3 class="role-title">What you can do now:</h3>
                        <ul class="feature-list">
                            <li class="feature-item">📚 <strong>Browse & Discover</strong>: Explore thousands of books across multiple genres and categories.</li>
                            <li class="feature-item">🛒 <strong>Smooth Checkout</strong>: Add books to your cart and checkout with ease using our secure payment system.</li>
                            <li class="feature-item">⭐ <strong>Personalized Experience</strong>: Keep track of your orders, save addresses, and build your wishlist.</li>
                        </ul>
                    </div>
                    
                    <p class="paragraph">
                        Ready to find your next great read? Click the button below to start exploring our catalog!
                    </p>
                    
                    <div class="cta-container">
                        <a href="{{ url('/') }}" class="cta-button" target="_blank">Start Exploring Books</a>
                    </div>
                @elseif($role === 'seller')
                    <div class="role-section">
                        <h3 class="role-title">Account Pending Review</h3>
                        <p class="paragraph" style="font-size: 13.5px; margin-bottom: 0;">
                            Your seller account registration has been received successfully. Our admin team is currently reviewing your documents (GST details, etc.). We will notify you as soon as your account is approved.
                        </p>
                    </div>
                    
                    <p class="paragraph">
                        Once approved, you will be able to list your books, manage inventory, and handle orders directly from your dashboard.
                    </p>
                    
                    <div class="cta-container">
                        <a href="{{ route('seller.dashboard') }}" class="cta-button" target="_blank">Go to Seller Dashboard</a>
                    </div>
                @elseif($role === 'rider')
                    <div class="role-section">
                        <h3 class="role-title">Rider Account Status</h3>
                        <p class="paragraph" style="font-size: 13.5px; margin-bottom: 0;">
                            Your rider registration is pending approval by the admin team. Once verified, you can log in, go online, and start accepting delivery assignments immediately.
                        </p>
                    </div>
                    
                    <p class="paragraph">
                        Keep track of your application status or access support resources by visiting your dashboard.
                    </p>
                    
                    <div class="cta-container">
                        <a href="{{ route('rider.dashboard') }}" class="cta-button" target="_blank">Go to Rider Dashboard</a>
                    </div>
                @endif
                
                <div class="divider"></div>
                
                <p class="paragraph" style="font-size: 12.5px; color: #64748b; margin-bottom: 0; text-align: center;">
                    If you have any questions or need support, feel free to reply to this email or visit our contact page.
                </p>
            </div>
            
            <div class="footer">
                <p class="footer-text">
                    &copy; {{ date('Y') }} KitabiAdda. All rights reserved.
                </p>
            </div>
        </div>
    </div>
</body>
</html>
