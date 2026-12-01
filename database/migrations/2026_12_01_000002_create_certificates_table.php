<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('level_id')->constrained()->cascadeOnDelete();
            $table->foreignId('certificate_purchase_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('certificate_number')->unique();
            $table->uuid('verification_code')->unique();
            $table->string('recipient_name', 100);
            $table->unsignedTinyInteger('score');
            $table->unsignedTinyInteger('stars');
            $table->boolean('is_debug')->default(false);
            $table->dateTime('level_completed_at');
            $table->dateTime('issued_at');
            $table->timestamps();

            $table->unique(['user_id', 'level_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('certificates');
    }
};
