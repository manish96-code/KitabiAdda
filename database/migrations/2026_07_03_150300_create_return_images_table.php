<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('return_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('return_request_id')->constrained()->onDelete('cascade');
            $table->string('image_path');
            $table->string('uploaded_by'); // customer, rider
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('return_images');
    }
};
