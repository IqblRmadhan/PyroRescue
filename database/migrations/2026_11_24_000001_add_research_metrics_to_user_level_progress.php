<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('user_level_progress', function (Blueprint $table) {
            $table->unsignedInteger('play_seconds')->default(0)->after('score');
            $table->unsignedInteger('run_attempts')->default(0)->after('play_seconds');
            $table->unsignedInteger('mistake_count')->default(0)->after('run_attempts');
            $table->unsignedInteger('hints_used')->default(0)->after('mistake_count');
            $table->timestamp('last_played_at')->nullable()->after('hints_used');
        });
    }

    public function down(): void
    {
        Schema::table('user_level_progress', function (Blueprint $table) {
            $table->dropColumn([
                'play_seconds',
                'run_attempts',
                'mistake_count',
                'hints_used',
                'last_played_at',
            ]);
        });
    }
};
