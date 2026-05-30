<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Add delivery workflow fields to orders table.
     */
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('delivery_otp', 6)->nullable()->after('rider_status');
            $table->timestamp('delivery_otp_expires_at')->nullable()->after('delivery_otp');
            $table->timestamp('rider_assigned_at')->nullable()->after('delivery_otp_expires_at');
            $table->timestamp('rider_accepted_at')->nullable()->after('rider_assigned_at');
            $table->timestamp('picked_up_at')->nullable()->after('rider_accepted_at');
            $table->timestamp('on_the_way_at')->nullable()->after('picked_up_at');
            $table->timestamp('delivered_at')->nullable()->after('on_the_way_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn([
                'delivery_otp',
                'delivery_otp_expires_at',
                'rider_assigned_at',
                'rider_accepted_at',
                'picked_up_at',
                'on_the_way_at',
                'delivered_at',
            ]);
        });
    }
};
