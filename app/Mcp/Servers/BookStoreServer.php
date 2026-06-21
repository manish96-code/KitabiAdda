<?php

declare(strict_types=1);

namespace App\Mcp\Servers;

use Laravel\Mcp\Server;

class BookStoreServer extends Server
{
    protected string $name = 'KitabiAdda MCP Server';

    protected string $version = '1.0.0';

    protected string $instructions = 'Interactive tools to manage books, track orders, change order status, and inspect seller wallet details for the KitabiAdda bookstore.';

    /**
     * @var array<int, class-string<\Laravel\Mcp\Server\Tool>>
     */
    protected array $tools = [
        \App\Mcp\Tools\SearchBooksTool::class,
        \App\Mcp\Tools\GetOrderDetailsTool::class,
        \App\Mcp\Tools\UpdateOrderStatusTool::class,
        \App\Mcp\Tools\GetSellerEarningsTool::class,
    ];
}
