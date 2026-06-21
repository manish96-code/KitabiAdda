<?php

declare(strict_types=1);

namespace App\Mcp\Tools;

use App\Models\OrderItem;
use App\Models\User;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Tool;

class GetSellerEarningsTool extends Tool
{
    protected string $name = 'get_seller_earnings';

    protected string $description = 'Retrieve wallet and payout balance statistics for a seller';

    /**
     * Get the tool's input schema.
     *
     * @param  \Illuminate\Contracts\JsonSchema\JsonSchema  $schema
     * @return array<string, \Illuminate\JsonSchema\Types\Type>
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'seller_email' => $schema->string()->description('The email of the seller')->required(),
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
            'seller_email' => 'required|email|exists:users,email',
        ]);

        $email = $request->get('seller_email');
        $user = User::where('email', $email)->where('role', 'seller')->first();

        if (!$user) {
            return Response::error("No seller found with email: {$email}");
        }

        $sellerId = $user->id;

        $orderItems = OrderItem::whereHas('book', function ($query) use ($sellerId): void {
            $query->where('seller_id', $sellerId);
        })
            ->whereHas('order', function ($query): void {
                $query->where('status', '!=', 'cancelled');
            })
            ->get();

        $totalEarnings = $orderItems->sum('seller_earning');
        $paidBalance = $orderItems->where('payout_status', 'paid')->sum('seller_earning');
        $requestedBalance = $orderItems->where('payout_status', 'requested')->sum('seller_earning');

        $pendingBalance = $orderItems->filter(function ($item): bool {
            return $item->payout_status === 'pending' && $item->order->status === 'delivered';
        })->sum('seller_earning');

        return Response::json([
            'seller' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'shop_name' => $user->seller?->shop_name,
            ],
            'earnings' => [
                'total_earnings' => (float) $totalEarnings,
                'paid_balance' => (float) $paidBalance,
                'requested_balance' => (float) $requestedBalance,
                'pending_balance' => (float) $pendingBalance,
            ],
        ]);
    }
}
