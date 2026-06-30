<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width,initial-scale=1.0">
    <title>Reply to your support query - KitabiAdda</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            background: #f4f6fb;
            font-family: Arial, Helvetica, sans-serif;
            color: #374151
        }

        table {
            border-collapse: collapse
        }

        @media only screen and (max-width:600px) {
            .container {
                width: 100% !important
            }

            .px {
                padding: 24px !important
            }

            .btn {
                display: block !important;
                width: 100% !important;
                box-sizing: border-box
            }
        }
    </style>
</head>

<body>
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:40px 10px">
        <tr>
            <td align="center">
                <table class="container" width="600" cellpadding="0" cellspacing="0"
                    style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
                    <tr>
                        <td style="background:#4f46e5;height:8px"></td>
                    </tr>
                    <tr>
                        <td class="px" align="center" style="padding:35px 40px 20px">
                            <div style="font-size:30px;font-weight:700;color:#111827">Kitabi<span
                                    style="color:#4f46e5">Adda</span></div>
                            <p style="margin:8px 0 0;color:#6b7280;font-size:14px">Your Ultimate Bookstore Destination
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td class="px" style="padding:15px 40px 40px">
                            <h1 style="font-size:22px;color:#111827">Hi {{ ucwords($name) }},</h1>
                            <p style="font-size:15px;line-height:1.8;color:#4b5563">
                                Our support team has reviewed your query regarding: <strong>"{{ $subject }}"</strong>.
                            </p>
                            
                            <!-- Reply message box -->
                            <table width="100%" style="background:#f3f4f6;border-left:4px solid #4f46e5;border-radius:4px;margin:20px 0">
                                <tr>
                                    <td style="padding:16px 20px;font-size:14px;line-height:1.7;color:#1f2937;white-space:pre-wrap;">{{ $replyMessage }}</td>
                                </tr>
                            </table>

                            <p style="font-size:15px;line-height:1.8;color:#4b5563">
                                If you have any further questions or if this doesn't fully answer your concern, please reply directly to this email.
                            </p>

                            <p align="center" style="margin-top:30px"><a href="{{ url('/') }}" class="btn"
                                    style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;padding:14px 30px;border-radius:6px;font-weight:bold">Visit
                                    KitabiAdda</a></p>
                        </td>
                    </tr>
                    <tr>
                        <td align="center" style="background:#f9fafb;padding:24px;border-top:1px solid #e5e7eb">
                            <p style="margin:0;font-size:12px;color:#6b7280">&copy; {{ date('Y') }} KitabiAdda. All
                                rights reserved.</p>
                            <p style="margin-top:8px;font-size:12px;color:#9ca3af">Made with ❤️ for book lovers.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>

</html>
