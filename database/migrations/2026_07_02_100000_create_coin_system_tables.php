<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {

        // Create coin_transactions table
        Schema::create('coin_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            $table->string('type');
            $table->integer('amount');
            $table->string('status')->default('completed');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // Seed initial configurations
        $now = now();
        $settings = [
            ['key' => 'rewards_status', 'value' => 'active'],
            ['key' => 'coin_conversion_rate_rs', 'value' => '100'],
            ['key' => 'coin_conversion_rate_coins', 'value' => '4'],
            ['key' => 'signup_bonus_coins', 'value' => '50'],
            ['key' => 'book_review_bonus_coins', 'value' => '5'],
            ['key' => 'rider_review_bonus_coins', 'value' => '5'],
            ['key' => 'return_period_days', 'value' => '7'],
            ['key' => 'rewards_redemption_status', 'value' => 'active'],
            ['key' => 'coin_redemption_rate_coins', 'value' => '1'],
            ['key' => 'coin_redemption_rate_rs', 'value' => '1'],
        ];

        foreach ($settings as $setting) {
            DB::table('settings')->updateOrInsert(
                ['key' => $setting['key']],
                ['value' => $setting['value'], 'created_at' => $now, 'updated_at' => $now]
            );
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('coin_transactions');

        $keys = [
            'rewards_status',
            'coin_conversion_rate_rs',
            'coin_conversion_rate_coins',
            'signup_bonus_coins',
            'book_review_bonus_coins',
            'rider_review_bonus_coins',
            'return_period_days',
            'rewards_redemption_status',
            'coin_redemption_rate_coins',
            'coin_redemption_rate_rs',
        ];

        DB::table('settings')->whereIn('key', $keys)->delete();
    }
};
