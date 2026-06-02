<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('order_items', function (Blueprint $table) {
            $table->string('payout_status')->default('pending')->after('picked_up_at');
            $table->timestamp('payout_requested_at')->nullable()->after('payout_status');
            $table->timestamp('payout_paid_at')->nullable()->after('payout_requested_at');
        });
    }

    public function down(): void
    {
        Schema::table('order_items', function (Blueprint $table) {
            $table->dropColumn(['payout_status', 'payout_requested_at', 'payout_paid_at']);
        });
    }
};
