<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('certificate_purchases', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('level_id')->constrained()->cascadeOnDelete();
            $table->string('order_id')->unique();
            $table->string('recipient_name', 100);
            $table->unsignedInteger('amount');
            $table->unsignedTinyInteger('snapshot_score');
            $table->unsignedTinyInteger('snapshot_stars');
            $table->dateTime('level_completed_at');
            $table->boolean('is_debug')->default(false);
            $table->enum('status', ['pending', 'paid', 'failed', 'expired', 'refunded'])->default('pending');
            $table->text('snap_token')->nullable();
            $table->string('payment_type')->nullable();
            $table->dateTime('paid_at')->nullable();
            $table->json('midtrans_response')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'level_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('certificate_purchases');
    }
};
