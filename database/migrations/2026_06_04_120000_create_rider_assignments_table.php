<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Create the rider_assignments event-log table
        Schema::create('rider_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rider_id')->constrained('riders')->onDelete('cascade');
            $table->foreignId('order_id')->constrained('orders')->onDelete('cascade');
            $table->enum('action', [
                'assigned',
                'accepted',     // rider accepted the delivery
                'rejected',     // rider rejected the delivery
                'picking_up',   // rider started picking up items
                'on_the_way',   // rider is on the way to customer
                'delivered',    // order delivered successfully
                'cancelled',    // admin cancelled rider assignment
            ]);
            $table->foreignId('performed_by')->nullable()->constrained('users')->onDelete('set null');
            $table->text('notes')->nullable(); // rejection reason, admin notes, etc.
            $table->timestamps();

            $table->index(['rider_id', 'order_id']);
            $table->index('action');
        });

        // 2. Drop the event columns from orders (now tracked in rider_assignments)
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn([
                'rider_assigned_at',
                'rider_accepted_at',
                'picked_up_at',
                'on_the_way_at',
                'rider_rejections',
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rider_assignments');

        Schema::table('orders', function (Blueprint $table) {
            $table->timestamp('rider_assigned_at')->nullable();
            $table->timestamp('rider_accepted_at')->nullable();
            $table->timestamp('picked_up_at')->nullable();
            $table->timestamp('on_the_way_at')->nullable();
            $table->json('rider_rejections')->nullable();
        });
    }
};
