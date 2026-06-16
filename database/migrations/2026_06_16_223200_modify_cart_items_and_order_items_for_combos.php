<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('cart_items', function (Blueprint $table) {
            // Drop unique constraint on cart_id and book_id
            $table->dropUnique('cart_items_cart_id_book_id_unique');
            
            // Make book_id nullable
            $table->unsignedBigInteger('book_id')->nullable()->change();

            // Add combo_id
            $table->foreignId('combo_id')->nullable()->after('book_id')->constrained('combos')->onDelete('cascade');
        });

        Schema::table('order_items', function (Blueprint $table) {
            // Add combo_id
            $table->foreignId('combo_id')->nullable()->after('book_id')->constrained('combos')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('order_items', function (Blueprint $table) {
            $table->dropForeign(['combo_id']);
            $table->dropColumn('combo_id');
        });

        Schema::table('cart_items', function (Blueprint $table) {
            $table->dropForeign(['combo_id']);
            $table->dropColumn('combo_id');

            // Restore book_id as NOT NULL
            $table->unsignedBigInteger('book_id')->nullable(false)->change();

            // Restore unique constraint
            $table->unique(['cart_id', 'book_id']);
        });
    }
};
