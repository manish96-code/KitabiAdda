<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class ShiprocketService
{
    protected $baseUrl = 'https://apiv2.shiprocket.in/v1/external';

    protected function isMockMode(): bool
    {
        return config('services.shiprocket.mock', false) ||
            empty(config('services.shiprocket.email')) ||
            empty(config('services.shiprocket.password')) ||
            config('app.env') === 'testing';
    }

    public function getToken()
    {
        if ($this->isMockMode()) {
            return 'mock-shiprocket-token-12345';
        }

        return Cache::remember('shiprocket_token', (24 * 60 * 60) - 1800, function () {
            $response = Http::withoutVerifying()->post("{$this->baseUrl}/auth/login", [
                'email' => config('services.shiprocket.email'),
                'password' => config('services.shiprocket.password'),
            ]);

            if ($response->successful()) {
                return $response->json('token');
            }

            throw new \Exception('Failed to authenticate with Shiprocket: ' . $response->body());
        });
    }

    public function createOrder(Order $order)
    {
        if ($this->isMockMode()) {
            Log::info("Shiprocket Service: Simulating order creation for Order #{$order->order_number}");
            return [
                'order_id' => (string) mt_rand(10000000, 99999999),
                'shipment_id' => (string) mt_rand(10000000, 99999999),
            ];
        }

        $token = $this->getToken();
        $shippingAddress = $order->shipping_address;
        $customer = $order->user;

        $receiverName = $shippingAddress['receiver_name'] ?? ($customer?->name ?? 'Customer');
        $nameParts = explode(' ', trim($receiverName), 2);
        $firstName = $nameParts[0];
        $lastName = $nameParts[1] ?? ' ';

        $orderItems = [];
        $totalWeight = 0;

        foreach ($order->items as $item) {
            $book = $item->book;
            $orderItems[] = [
                'name' => $item->title,
                'sku' => $book?->slug ?? 'book-' . $item->id,
                'units' => (int) $item->quantity,
                'selling_price' => (float) $item->selling_price,
            ];
            // Convert database weight (grams) to kg (expected by Shiprocket)
            $weight = $book?->weight ? ((float) $book->weight / 1000) : 0.5; // default 0.5kg
            $totalWeight += $weight * (int) $item->quantity;
        }

        $payload = [
            'order_id' => (string) $order->order_number,
            'order_date' => $order->created_at->format('Y-m-d H:i'),
            'pickup_location' => env('SHIPROCKET_PICKUP_LOCATION', 'warehouse'),
            'comment' => 'KitabiAdda Shipment',
            'billing_customer_name' => $firstName,
            'billing_last_name' => $lastName,
            'billing_address' => $shippingAddress['address_line_1'] . ($shippingAddress['address_line_2'] ? ', ' . $shippingAddress['address_line_2'] : ''),
            'billing_city' => $shippingAddress['city'],
            'billing_pincode' => $shippingAddress['pincode'],
            'billing_state' => $shippingAddress['state'],
            'billing_country' => 'India',
            'billing_email' => $customer?->email ?? 'customer@example.com',
            'billing_phone' => $shippingAddress['receiver_phone'] ?? ($customer?->mobile ?? '9999999999'),
            'shipping_is_billing' => true,
            'order_items' => $orderItems,
            'payment_method' => $order->payment?->payment_method === 'cod' ? 'COD' : 'Prepaid',
            'sub_total' => (float) $order->subtotal,
            'length' => 15,
            'breadth' => 15,
            'height' => 5,
            'weight' => $totalWeight > 0 ? $totalWeight : 0.5,
        ];

        $response = Http::withoutVerifying()
            ->withToken($token)
            ->post("{$this->baseUrl}/orders/create/adhoc", $payload);

        if ($response->successful() && $response->json('order_id')) {
            return [
                'order_id' => (string) $response->json('order_id'),
                'shipment_id' => (string) $response->json('shipment_id'),
            ];
        }

        $errorMessage = $response->json('message') ?? $response->body();
        throw new \Exception('Failed to create Shiprocket order: ' . $errorMessage);
    }

    public function assignAWB($shipmentId)
    {
        if ($this->isMockMode()) {
            Log::info("Shiprocket Service: Simulating AWB assignment for shipment ID: {$shipmentId}");
            return [
                'awb_code' => 'SR' . mt_rand(100000000, 999999999) . 'IN',
                'courier_name' => 'Shiprocket Express',
            ];
        }

        $token = $this->getToken();
        $response = Http::withoutVerifying()
            ->withToken($token)
            ->post("{$this->baseUrl}/courier/assign/awb", [
                'shipment_id' => (int) $shipmentId,
            ]);

        if ($response->successful()) {
            $awbData = $response->json('response.data') ?? $response->json();
            if (!empty($awbData['awb_code'])) {
                return [
                    'awb_code' => $awbData['awb_code'],
                    'courier_name' => $awbData['courier_name'] ?? 'Shiprocket Courier',
                ];
            }
        }

        $errorMsg = $response->json('message') ?? ($response->json('response.message') ?? $response->body());
        throw new \Exception('Failed to assign Shiprocket AWB: ' . $errorMsg);
    }

    public function generateLabel($shipmentId)
    {
        if ($this->isMockMode()) {
            Log::info("Shiprocket Service: Simulating label generation for shipment ID: {$shipmentId}");
            return 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';
        }

        $token = $this->getToken();
        $response = Http::withoutVerifying()
            ->withToken($token)
            ->post("{$this->baseUrl}/courier/generate/label", [
                'shipment_id' => [(int) $shipmentId],
            ]);

        if ($response->successful() && $response->json('label_url')) {
            return $response->json('label_url');
        }

        $errorMsg = $response->json('message') ?? ($response->json('response.message') ?? $response->body());
        throw new \Exception('Failed to generate Shiprocket label: ' . $errorMsg);
    }

    public function getTrackingData($shipmentId)
    {
        if ($this->isMockMode()) {
            Log::info("Shiprocket Service: Simulating tracking request for shipment ID: {$shipmentId}");
            return [
                'tracking_data' => [
                    'track_status' => 1,
                    'shipment_status' => 'Shipped',
                    'shipment_track' => [
                        [
                            'id' => $shipmentId,
                            'awb_code' => 'SR123456789IN',
                            'current_status' => 'Out for Delivery',
                            'pickup_date' => now()->subDay()->toDateTimeString(),
                            'delivered_date' => null,
                            'origin' => 'Mumbai',
                            'destination' => 'Delhi',
                        ]
                    ],
                    'shipment_track_activities' => [
                        [
                            'date' => now()->toDateTimeString(),
                            'status' => 'Out for Delivery',
                            'activity' => 'Out for delivery from Delhi Hub',
                            'location' => 'Delhi',
                        ],
                        [
                            'date' => now()->subHours(12)->toDateTimeString(),
                            'status' => 'In Transit',
                            'activity' => 'Shipment arrived at Delhi Hub',
                            'location' => 'Delhi',
                        ],
                        [
                            'date' => now()->subDay()->toDateTimeString(),
                            'status' => 'Picked Up',
                            'activity' => 'Shipment picked up from origin location',
                            'location' => 'Mumbai',
                        ],
                    ]
                ]
            ];
        }

        $token = $this->getToken();
        $response = Http::withoutVerifying()
            ->withToken($token)
            ->get("{$this->baseUrl}/courier/track/shipment/{$shipmentId}");

        if ($response->successful()) {
            return $response->json();
        }

        $errorMsg = $response->json('message') ?? $response->body();
        throw new \Exception('Failed to fetch Shiprocket tracking data: ' . $errorMsg);
    }
}