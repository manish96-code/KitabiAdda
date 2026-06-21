<?php

declare(strict_types=1);

namespace App\Mcp\Tools;

use App\Models\Order;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Tool;

class UpdateOrderStatusTool extends Tool
{
    protected string $name = 'update_order_status';

    protected string $description = 'Update the status of an order';

    /**
     * Get the tool's input schema.
     *
     * @param  \Illuminate\Contracts\JsonSchema\JsonSchema  $schema
     * @return array<string, \Illuminate\JsonSchema\Types\Type>
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'order_number' => $schema->string()->description('The order number')->required(),
            'status' => $schema->string()
                ->description('The new status for the order')
                ->enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'])
                ->required(),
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
            'status' => 'required|string|in:pending,confirmed,processing,shipped,delivered,cancelled,returned',
        ]);

        $orderNumber = $request->get('order_number');
        $status = $request->get('status');

        $order = Order::where('order_number', $orderNumber)->first();

        if (!$order) {
            return Response::error("Order not found with order number: {$orderNumber}");
        }

        $oldStatus = $order->status;
        $order->update(['status' => $status]);

        if (class_exists(\App\Events\OrderStatusUpdated::class)) {
            event(new \App\Events\OrderStatusUpdated($order));
        }

        return Response::json([
            'success' => true,
            'order_number' => $orderNumber,
            'old_status' => $oldStatus,
            'new_status' => $status,
            'message' => "Order status updated successfully from {$oldStatus} to {$status}.",
        ]);
    }
}
