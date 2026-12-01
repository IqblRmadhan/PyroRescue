<?php

namespace Tests\Feature;

use App\Models\Level;
use App\Models\User;
use App\Models\UserLevelProgress;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PlayerActivityTest extends TestCase
{
    use RefreshDatabase;

    public function test_player_activity_is_added_to_the_current_level(): void
    {
        $this->seed();
        $player = User::factory()->create();

        $this->actingAs($player)->postJson('/progress/activity', [
            'level' => 1,
            'active_seconds' => 15,
            'run_attempts' => 2,
            'mistakes' => 1,
            'hints' => 1,
        ])->assertOk()->assertJson(['saved' => true]);

        $progress = UserLevelProgress::where('user_id', $player->id)
            ->where('level_id', Level::where('level_number', 1)->value('id'))
            ->firstOrFail();
        $this->assertSame(15, $progress->play_seconds);
        $this->assertSame(2, $progress->run_attempts);
        $this->assertSame(1, $progress->mistake_count);
        $this->assertSame(1, $progress->hints_used);
        $this->assertNotNull($progress->last_played_at);

        $this->actingAs($player)->postJson('/progress/activity', [
            'level' => 1,
            'active_seconds' => 10,
            'run_attempts' => 1,
            'mistakes' => 0,
            'hints' => 0,
        ])->assertOk();

        $progress->refresh();
        $this->assertSame(25, $progress->play_seconds);
        $this->assertSame(3, $progress->run_attempts);
        $this->assertSame(1, $progress->mistake_count);
    }

    public function test_debug_admin_activity_is_not_recorded(): void
    {
        $this->seed();
        $admin = User::where('email', 'admin@admin.com')->firstOrFail();

        $this->actingAs($admin)->postJson('/progress/activity', [
            'level' => 1,
            'active_seconds' => 10,
            'run_attempts' => 1,
            'mistakes' => 1,
            'hints' => 1,
        ])->assertForbidden();
    }
}
