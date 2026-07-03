<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Add wallet_balance to users table
        if (Schema::hasTable('users') && !Schema::hasColumn('users', 'wallet_balance')) {
            Schema::table('users', function (Blueprint $table) {
                $table->decimal('wallet_balance', 10, 2)->default(0.00)->after('coins');
            });
        }

        // 2. Create return_requests table
        Schema::create('return_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('status')->default('requested'); // requested, approved, rejected, rider_assigned, pickup_scheduled, picked_up, delivered_to_seller, refund_pending, refund_processing, refund_completed, closed
            $table->string('refund_method'); // original_payment_method, wallet, manual, bank_transfer
            $table->json('bank_details')->nullable();
            $table->text('admin_remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        // 3. Create return_request_items table
        Schema::create('return_request_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('return_request_id')->constrained()->onDelete('cascade');
            $table->foreignId('order_item_id')->constrained()->onDelete('cascade');
            $table->unsignedInteger('quantity')->default(1);
            $table->string('reason'); // Wrong Product, Damaged Product, Missing Pages, Wrong Edition, Quality Issue, Defective Product, Other
            $table->text('description')->nullable();
            $table->decimal('refund_amount', 10, 2);
            $table->unsignedInteger('refund_coins')->default(0);
            $table->timestamps();
        });

        // 4. Create return_images table
        Schema::create('return_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('return_request_id')->constrained()->onDelete('cascade');
            $table->string('image_path');
            $table->string('uploaded_by'); // customer, rider
            $table->timestamps();
        });

        // 5. Create return_pickups table
        Schema::create('return_pickups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('return_request_id')->constrained()->onDelete('cascade');
            $table->foreignId('rider_id')->nullable()->constrained('riders')->onDelete('set null');
            $table->string('status')->default('assigned'); // assigned, accepted, rejected, completed
            $table->string('verification_status')->nullable(); // accepted, rejected
            $table->text('verification_notes')->nullable();
            $table->timestamp('scheduled_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });

        // 6. Create refunds table
        Schema::create('refunds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('return_request_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->decimal('amount', 10, 2);
            $table->unsignedInteger('coins')->default(0);
            $table->string('method'); // original_payment_method, wallet, manual, bank_transfer
            $table->string('status')->default('pending'); // pending, processing, completed, failed
            $table->timestamps();
        });

        // 7. Create refund_transactions table
        Schema::create('refund_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('refund_id')->constrained()->onDelete('cascade');
            $table->string('transaction_id')->nullable();
            $table->string('gateway'); // razorpay, wallet, manual, bank
            $table->decimal('amount', 10, 2);
            $table->string('status');
            $table->json('payload')->nullable();
            $table->timestamps();
        });

        // 8. Create return_status_history table
        Schema::create('return_status_history', function (Blueprint $table) {
            $table->id();
            $table->foreignId('return_request_id')->constrained()->onDelete('cascade');
            $table->string('status');
            $table->foreignId('changed_by')->constrained('users')->onDelete('cascade');
            $table->text('remarks')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('return_status_history');
        Schema::dropIfExists('refund_transactions');
        Schema::dropIfExists('refunds');
        Schema::dropIfExists('return_pickups');
        Schema::dropIfExists('return_images');
        Schema::dropIfExists('return_request_items');
        Schema::dropIfExists('return_requests');

        if (Schema::hasTable('users') && Schema::hasColumn('users', 'wallet_balance')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('wallet_balance');
            });
        }
    }
};
