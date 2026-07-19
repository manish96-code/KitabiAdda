#!/bin/sh
set -e

# Run database migrations
echo "Running migrations..."
php artisan migrate --force

# Cache configuration, routes, and views for production performance
echo "Caching configurations..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Execute the container's main command (Supervisord)
echo "Starting application server..."
exec "$@"
