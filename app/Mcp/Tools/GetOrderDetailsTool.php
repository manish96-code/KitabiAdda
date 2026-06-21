<?php

declare(strict_types=1);

namespace App\Mcp\Tools;

use App\Models\Order;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Tool;

class GetOrderDetailsTool extends Tool
{
    protected string $name = 'get_order_details';

    protected string $description = 'Retrieve details of an order using its order number';

    /**
     * Get the tool's input schema.
     *
     * @param  \Illuminate\Contracts\JsonSchema\JsonSchema  $schema
     * @return array<string, \Illuminate\JsonSchema\Types\Type>
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'order_number' => $schema->string()->description('The order number (e.g. OR260527ABCDE)')->required(),
        ];
    }

    /**
     * Handle the tool request.
     *
     * @param  \Laravel\Mcp\Request  $request
     * @return \Laravel\Mcp\Response
     */
    public function handle(Request $request): Response
    {
        $request->validate([
            'order_number' => 'required|string',
        ]);

        $orderNumber = $request->get('order_number');

        $order = Order::where('order_number', $orderNumber)
            ->with(['user', 'rider', 'items.book', 'payment'])
            ->first();

        if (!$order) {
            return Response::error("Order not found with order number: {$orderNumber}");
        }

        $orderDetails = [
            'id' => $order->id,
            'order_number' => $order->order_number,
            'status' => $order->status,
            'rider_status' => $order->rider_status,
            'customer' => [
                'name' => $order->user->name ?? 'Guest',
                'email' => $order->user->email ?? null,
                'mobile' => $order->user->mobile ?? null,
            ],
            'rider' => $order->rider ? [
                'name' => $order->rider->name,
                'phone' => $order->rider->phone,
            ] : null,
            'shipping_address' => $order->shipping_address,
            'financials' => [
                'subtotal' => (float) $order->subtotal,
                'tax' => (float) $order->tax_amount,
                'discount' => (float) $order->discount,
                'coupon_discount' => (float) $order->coupon_discount,
                'coupon_code' => $order->coupon_code,
                'shipping' => (float) $order->shipping,
                'total' => (float) $order->total,
            ],
            'payment' => $order->payment ? [
                'method' => $order->payment->payment_method,
                'status' => $order->payment->status,
                'transaction_id' => $order->payment->transaction_id,
            ] : null,
            'items' => $order->items->map(function ($item): array {
                return [
                    'id' => $item->id,
                    'book_id' => $item->book_id,
                    'title' => $item->title,
                    'author' => $item->author,
                    'quantity' => (int) $item->quantity,
                    'selling_price' => (float) $item->selling_price,
                    'mrp' => (float) $item->mrp,
                    'total_price' => (float) $item->total_price,
                    'seller_earning' => (float) $item->seller_earning,
                    'payout_status' => $item->payout_status,
                ];
            }),
            'created_at' => $order->created_at->toIso8601String(),
        ];

        return Response::json($orderDetails);
    }
}
