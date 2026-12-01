<?php

namespace Tests\Feature;

use App\Models\Level;
use App\Models\User;
use App\Models\UserLevelProgress;
use Illuminate\Support\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ResearchDataTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_debug_admin_can_open_research_data(): void
    {
        $this->seed();
        $admin = User::where('email', 'admin@admin.com')->firstOrFail();
        $player = User::factory()->create();

        $this->actingAs($player)->get('/admin/data-pengujian')->assertForbidden();
        $this->actingAs($admin)->get('/admin/data-pengujian')->assertOk();
    }

    public function test_table_shows_player_progress_without_listing_admin(): void
    {
        $this->seed();
        $admin = User::where('email', 'admin@admin.com')->firstOrFail();
        $player = User::factory()->create([
            'name' => 'Responden Satu',
            'email' => 'responden@example.com',
        ]);
        $level = Level::where('level_number', 3)->firstOrFail();
        UserLevelProgress::create([
            'user_id' => $player->id,
            'level_id' => $level->id,
            'status' => 'unlocked',
            'completed_challenges' => 1,
            'score' => 80,
            'play_seconds' => 502,
            'run_attempts' => 6,
            'mistake_count' => 3,
            'hints_used' => 2,
            'level3_checkpoint' => [
                'attempts' => 6,
                'hintsUsed' => 2,
            ],
        ]);

        $this->actingAs($admin)
            ->get('/admin/data-pengujian')
            ->assertOk()
            ->assertSee('Responden Satu')
            ->assertSee('responden@example.com')
            ->assertSee('Level 3 · Challenge 2')
            ->assertSee('L3: 80')
            ->assertSee('00:08:22')
            ->assertSee('>6<', false)
            ->assertSee('>3<', false)
            ->assertSee('>2<', false)
            ->assertDontSee('admin@admin.com');
    }

    public function test_debug_admin_can_delete_a_player_and_their_progress(): void
    {
        $this->seed();
        $admin = User::where('email', 'admin@admin.com')->firstOrFail();
        $player = User::factory()->create(['name' => 'Responden Hapus']);
        $level = Level::where('level_number', 1)->firstOrFail();
        UserLevelProgress::create([
            'user_id' => $player->id,
            'level_id' => $level->id,
            'status' => 'unlocked',
        ]);

        $this->actingAs($admin)
            ->delete(route('admin.research-data.destroy', $player))
            ->assertRedirect(route('admin.research-data'))
            ->assertSessionHas('status');

        $this->assertDatabaseMissing('users', ['id' => $player->id]);
        $this->assertDatabaseMissing('user_level_progress', ['user_id' => $player->id]);
    }

    public function test_players_are_sorted_by_their_oldest_recorded_game_activity(): void
    {
        $this->seed();
        $admin = User::where('email', 'admin@admin.com')->firstOrFail();
        $level = Level::where('level_number', 1)->firstOrFail();
        $laterPlayer = User::factory()->create(['name' => 'Pemain Baru']);
        $earlierPlayer = User::factory()->create(['name' => 'Pemain Lama']);

        UserLevelProgress::create([
            'user_id' => $laterPlayer->id,
            'level_id' => $level->id,
            'status' => 'unlocked',
            'last_played_at' => Carbon::parse('2026-11-27 11:00:00'),
        ]);
        UserLevelProgress::create([
            'user_id' => $earlierPlayer->id,
            'level_id' => $level->id,
            'status' => 'unlocked',
            'last_played_at' => Carbon::parse('2026-11-27 09:00:00'),
        ]);

        $this->actingAs($admin)
            ->get(route('admin.research-data'))
            ->assertOk()
            ->assertSeeInOrder(['Pemain Lama', 'Pemain Baru']);
    }

    public function test_higher_total_score_ranks_before_faster_lower_score(): void
    {
        $this->seed();
        $admin = User::where('email', 'admin@admin.com')->firstOrFail();
        $level = Level::where('level_number', 1)->firstOrFail();
        $higherScore = User::factory()->create(['name' => 'Skor Tinggi']);
        $fasterLowerScore = User::factory()->create(['name' => 'Skor Rendah Cepat']);

        UserLevelProgress::create([
            'user_id' => $higherScore->id,
            'level_id' => $level->id,
            'status' => 'completed',
            'score' => 95,
            'play_seconds' => 900,
            'last_played_at' => Carbon::parse('2026-11-27 11:00:00'),
        ]);
        UserLevelProgress::create([
            'user_id' => $fasterLowerScore->id,
            'level_id' => $level->id,
            'status' => 'completed',
            'score' => 80,
            'play_seconds' => 120,
            'last_played_at' => Carbon::parse('2026-11-27 10:00:00'),
        ]);

        $this->actingAs($admin)
            ->get(route('admin.research-data'))
            ->assertOk()
            ->assertSeeInOrder(['Skor Tinggi', 'Skor Rendah Cepat']);
    }

    public function test_regular_player_cannot_delete_accounts_and_admin_cannot_delete_itself(): void
    {
        $this->seed();
        $admin = User::where('email', 'admin@admin.com')->firstOrFail();
        $player = User::factory()->create();

        $this->actingAs($player)
            ->delete(route('admin.research-data.destroy', $player))
            ->assertForbidden();
        $this->actingAs($admin)
            ->delete(route('admin.research-data.destroy', $admin))
            ->assertForbidden();

        $this->assertDatabaseHas('users', ['id' => $player->id]);
        $this->assertDatabaseHas('users', ['id' => $admin->id]);
    }
}
