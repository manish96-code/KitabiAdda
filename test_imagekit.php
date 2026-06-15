<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$kernel->bootstrap();

echo "Public Key: " . config('services.imagekit.public_key') . "\n";
echo "Private Key: " . config('services.imagekit.private_key') . "\n";
echo "URL Endpoint: " . config('services.imagekit.url_endpoint') . "\n";
