<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class DebugAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeded_admin_has_requested_credentials_and_all_levels(): void
    {
        $this->seed();
        $admin = User::where('email', 'admin@admin.com')->firstOrFail();

        $this->assertTrue($admin->isDebugAdmin());
        $this->assertTrue(Hash::check('admin123', $admin->password));
        $this->actingAs($admin);
        foreach ([1, 2, 3] as $level) {
            $this->get("/game/{$level}")->assertOk()
                ->assertSee('data-debug-admin="true"', false)
                ->assertSee('data-progress-url=""', false)
                ->assertSee('id="story-skip"', false)
                ->assertSee('id="debug-story-toggle"', false)
                ->assertSee('Nonaktifkan Cerita')
                ->assertSee('id="debug-answer"', false);
        }
        $this->postJson('/progress/challenge', ['level' => 1, 'challenge' => 1])->assertForbidden();
        $this->postJson('/progress/level3-checkpoint', [])->assertForbidden();
    }

    public function test_regular_player_cannot_register_reserved_admin_email(): void
    {
        $this->post('/register', [
            'name' => 'Pemain',
            'email' => 'admin@admin.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertSessionHasErrors('email');
    }
}
