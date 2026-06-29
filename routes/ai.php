<?php

declare(strict_types=1);

use App\Mcp\Servers\BookStoreServer;
use Laravel\Mcp\Facades\Mcp;

Mcp::web('/mcp', BookStoreServer::class);
Mcp::local('bookstore', BookStoreServer::class);
