<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $obsoleteColumns = [
            'users' => ['is_admin'],
            'user_level_progress' => ['play_seconds', 'run_attempts', 'mistake_count', 'hints_used', 'last_played_at'],
            'certificate_purchases' => ['is_debug'],
            'certificates' => ['is_debug'],
        ];

        foreach ($obsoleteColumns as $tableName => $columns) {
            if (!Schema::hasTable($tableName)) {
                continue;
            }

            $existing = array_values(array_filter($columns,
                fn (string $column) => Schema::hasColumn($tableName, $column)));

            if ($existing) {
                Schema::table($tableName, function (Blueprint $table) use ($existing) {
                    $table->dropColumn($existing);
                });
            }
        }
    }

    public function down(): void
    {
        // Data pengujian yang dihapus tidak dapat dipulihkan melalui rollback.
    }
};
