<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DebugAdminSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::firstOrNew(['email' => 'admin@admin.com']);
        $admin->name = 'Admin Debug';
        $admin->email = 'admin@admin.com';
        $admin->password = 'admin123';
        $admin->is_admin = true;
        $admin->save();
    }
}
