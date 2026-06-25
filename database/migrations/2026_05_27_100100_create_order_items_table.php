<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->foreignId('book_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('book_variant_id')->nullable()->constrained('book_variants')->nullOnDelete();
            $table->string('title');
            $table->string('author')->nullable();
            $table->decimal('mrp', 10, 2);
            $table->decimal('selling_price', 10, 2);
            $table->integer('quantity');
            $table->decimal('total_price', 10, 2);
            $table->decimal('admin_commission_percent', 5, 2)->default(30);
            $table->decimal('admin_commission_amount', 10, 2)->default(0);
            $table->decimal('seller_earning', 10, 2)->default(0);
            $table->json('book_details')->nullable();
            $table->timestamp('picked_up_at')->nullable();
            $table->string('payout_status')->default('pending');
            $table->timestamp('payout_requested_at')->nullable();
            $table->timestamp('payout_paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_items');
    }
};