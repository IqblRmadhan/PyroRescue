<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('users')->whereNull('avatar_character')->update(['avatar_character' => 'pyro']);

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('avatar_photo_path');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('avatar_photo_path')->nullable();
        });
    }
};
