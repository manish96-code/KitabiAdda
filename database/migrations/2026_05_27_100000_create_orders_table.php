<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number')->unique();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('rider_id')->nullable()->constrained('riders')->onDelete('set null');
            $table->enum('rider_status', ['pending', 'accepted', 'rejected', 'picking_up', 'on_the_way', 'delivered'])->nullable()->default(null);
            $table->string('delivery_otp', 6)->nullable();
            $table->timestamp('delivery_otp_expires_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->json('shipping_address');
            $table->decimal('subtotal', 10, 2);
            $table->decimal('tax_amount', 10, 2)->default(0);
            $table->decimal('discount', 10, 2)->default(0);
            $table->decimal('coupon_discount', 10, 2)->default(0);
            $table->string('coupon_code')->nullable();
            $table->decimal('shipping', 10, 2)->default(0);
            $table->decimal('total', 10, 2); 
            $table->unsignedInteger('coins_redeemed')->default(0);
            $table->decimal('coins_discount', 10, 2)->default(0.00);
            $table->enum('status', ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'])->default('confirmed');
            $table->string('shiprocket_order_id')->nullable();
            $table->string('shiprocket_shipment_id')->nullable();
            $table->string('awb_code')->nullable();
            $table->string('courier_name')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};