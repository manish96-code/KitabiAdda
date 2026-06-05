<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rider_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rider_id')->constrained('riders')->onDelete('cascade');
            $table->foreignId('order_id')->constrained('orders')->onDelete('cascade');
            $table->enum('action', [
                'assigned',
                'accepted',
                'rejected',
                'picking_up',
                'on_the_way',
                'delivered',
                'cancelled',
            ]);
            $table->foreignId('performed_by')->nullable()->constrained('users')->onDelete('set null');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['rider_id', 'order_id']);
            $table->index('action');
        });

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
