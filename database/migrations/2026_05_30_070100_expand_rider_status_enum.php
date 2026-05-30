<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Expand rider_status enum to support full delivery lifecycle.
     * pending → accepted → picking_up → on_the_way → delivered
     *                    ↘ rejected (dead end)
     */
    public function up(): void
    {
        DB::statement("ALTER TABLE orders MODIFY COLUMN rider_status ENUM('pending', 'accepted', 'rejected', 'picking_up', 'on_the_way', 'delivered') NULL DEFAULT NULL");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("ALTER TABLE orders MODIFY COLUMN rider_status ENUM('pending', 'accepted', 'rejected') NULL DEFAULT NULL");
    }
};
