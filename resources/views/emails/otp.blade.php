<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password Reset OTP - KitabiAdda</title>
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
            font-size: 20px;
            font-weight: 700;
            color: #0f172a;
            margin-top: 0;
            margin-bottom: 16px;
        }
        
        .paragraph {
            font-size: 14px;
            line-height: 1.6;
            color: #475569;
            margin-top: 0;
            margin-bottom: 20px;
        }
        
        .otp-container {
            background-color: #f8fafc;
            border: 2px dashed #cbd5e1;
            border-radius: 8px;
            padding: 24px;
            text-align: center;
            margin: 24px 0;
        }
        
        .otp-label {
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: #64748b;
            margin-bottom: 8px;
        }
        
        .otp-code {
            font-family: 'Inter', monospace;
            font-size: 38px;
            font-weight: 800;
            letter-spacing: 0.2em;
            color: #4f46e5;
            margin: 0;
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
                font-size: 18px !important;
                margin-bottom: 12px !important;
            }
            .paragraph {
                font-size: 13px !important;
                line-height: 1.5 !important;
                margin-bottom: 16px !important;
            }
            .otp-container {
                padding: 16px 12px !important;
                margin: 20px 0 !important;
            }
            .otp-code {
                font-size: 32px !important;
                letter-spacing: 0.15em !important;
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
                <h2 class="greeting">Reset your password</h2>
                
                <p class="paragraph">
                    We received a request to reset the password for your account. Please use the verification code below to complete the request:
                </p>
                
                <div class="otp-container">
                    <div class="otp-label">Verification Code</div>
                    <div class="otp-code">{{ $otp }}</div>
                </div>
                
                <p class="paragraph">
                    This code is only valid for <strong>15 minutes</strong>. If you did not request this, you can safely ignore this email and your password will remain unchanged.
                </p>
            </div>
            
            <div class="footer">
                <p class="footer-text">
                    This email was sent to {{ $email }}.
                </p>
                <p class="footer-text">
                    &copy; {{ date('Y') }} KitabiAdda. All rights reserved.
                </p>
            </div>
        </div>
    </div>
</body>
</html>
