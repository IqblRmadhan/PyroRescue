<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\UserLevelProgress;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PlayerProgressTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_new_account_starts_at_level_one_and_cannot_skip_levels_or_challenges(): void
    {
        $this->actingAs(User::factory()->create());
        $this->get('/main-menu')->assertOk()->assertSee('Selesaikan semua misi di Level 1')->assertSee('Selesaikan semua misi di Level 2');
        foreach ([2, 3] as $level) {
            $this->get('/game/'.$level)
                ->assertRedirect(route('main-menu'))
                ->assertSessionHas('status', 'Selesaikan level sebelumnya untuk membuka misi ini.');
        }
        $this->postJson('/progress/challenge', ['level' => 2, 'challenge' => 1])->assertForbidden();
        $this->postJson('/progress/challenge', ['level' => 1, 'challenge' => 3])->assertUnprocessable();
        $this->assertDatabaseCount('user_level_progress', 0);
    }

    public function test_progress_resumes_and_achievements_and_unlocks_follow_actual_completed_tasks(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);
        $this->postJson('/progress/challenge', ['level' => 1, 'challenge' => 1])->assertOk()
            ->assertJsonPath('achievements.0.earned', true)->assertJsonPath('achievements.1.earned', false);
        $this->get('/game/1')->assertOk()->assertSee('data-resume-challenge="2"', false);
        foreach ([2, 3] as $challenge) $this->postJson('/progress/challenge', ['level' => 1, 'challenge' => $challenge])->assertOk();
        $this->get('/game/2')->assertRedirect(route('main-menu'));
        $this->get('/game/3')->assertRedirect(route('main-menu'));
        $this->postJson('/progress/challenge', ['level' => 1, 'challenge' => 4, 'score' => 100])->assertOk();
        $this->get('/game/2')->assertOk();
        $this->get('/game/3')->assertRedirect(route('main-menu'));
        $this->postJson('/progress/challenge', ['level' => 1, 'challenge' => 1])->assertOk()->assertJsonPath('totalStars', 3);
        $this->assertDatabaseCount('user_level_progress', 1);
        foreach ([1, 2, 3, 4] as $challenge) {
            $response = $this->postJson('/progress/challenge', ['level' => 2, 'challenge' => $challenge,
                ...($challenge === 4 ? ['score' => 100] : [])])->assertOk();
        }
        $response->assertJsonPath('levels.3.unlocked', true)->assertJsonPath('totalStars', 6)->assertJsonPath('earnedAchievements', 6);
        $this->get('/game/3')->assertOk();
        $this->assertSame(2, UserLevelProgress::where('user_id', $user->id)->where('status', 'completed')->count());
        $this->get('/main-menu')->assertOk()->assertSee(route('profile'), false);
        $this->get('/profile')->assertOk()->assertSee('<strong>6<small> / 9</small></strong><span>Bintang terkumpul</span>', false);
        $this->post('/logout');
        $this->post('/login', ['email' => $user->email, 'password' => 'password'])->assertRedirect(route('main-menu'));
        $this->get('/profile')->assertOk()->assertSee('<strong>6<small> / 9</small></strong><span>Bintang terkumpul</span>', false);
        $this->actingAs(User::factory()->create());
        $this->get('/game/2')->assertRedirect(route('main-menu'));
        $this->get('/profile')->assertOk()->assertSee('<strong>0<small> / 9</small></strong><span>Bintang terkumpul</span>', false);
    }

    public function test_finish_requires_all_challenges_but_no_minimum_score_to_unlock_next_level(): void
    {
        $this->actingAs(User::factory()->create());
        foreach ([1, 2, 3] as $challenge) {
            $this->postJson('/progress/challenge', ['level' => 1, 'challenge' => $challenge])->assertOk();
        }
        $this->get('/game/2')->assertRedirect(route('main-menu'));
        $this->postJson('/progress/challenge', ['level' => 1, 'challenge' => 4])->assertUnprocessable();
        $this->postJson('/progress/challenge', ['level' => 1, 'challenge' => 4, 'score' => 69])
            ->assertOk()->assertJsonPath('levels.2.unlocked', true)->assertJsonPath('levels.1.stars', 0)
            ->assertJsonPath('levels.1.completed', true)->assertJsonPath('achievements.2.tier', 'Tuntas');
        $this->get('/game/1')->assertOk()->assertSee('data-resume-challenge="1"', false);
        $this->get('/game/2')->assertOk();
        $this->postJson('/progress/challenge', ['level' => 1, 'challenge' => 4, 'score' => 70])
            ->assertOk()->assertJsonPath('levels.2.unlocked', true)->assertJsonPath('levels.1.stars', 1);
        $this->get('/game/2')->assertOk();
        $this->postJson('/progress/challenge', ['level' => 1, 'challenge' => 4, 'score' => 85])
            ->assertOk()->assertJsonPath('levels.1.stars', 2);
        $this->postJson('/progress/challenge', ['level' => 1, 'challenge' => 4, 'score' => 100])
            ->assertOk()->assertJsonPath('levels.1.stars', 3);
        foreach ([1, 2, 3] as $challenge) {
            $this->postJson('/progress/challenge', ['level' => 2, 'challenge' => $challenge])->assertOk();
        }
        $this->postJson('/progress/challenge', ['level' => 2, 'challenge' => 4, 'score' => 69])
            ->assertOk()->assertJsonPath('levels.3.unlocked', true)->assertJsonPath('levels.2.completed', true);
        $this->postJson('/progress/challenge', ['level' => 2, 'challenge' => 4, 'score' => 70])
            ->assertOk()->assertJsonPath('levels.3.unlocked', true)->assertJsonPath('levels.2.stars', 1);
        $this->postJson('/progress/challenge', ['level' => 1, 'challenge' => 4, 'score' => 10])
            ->assertOk()->assertJsonPath('levels.1.score', 100)->assertJsonPath('achievements.2.tier', 'Emas');
        foreach ([1, 2, 3] as $challenge) {
            $this->postJson('/progress/challenge', ['level' => 3, 'challenge' => $challenge])->assertOk();
        }
        $this->postJson('/progress/challenge', ['level' => 3, 'challenge' => 4, 'score' => 1])
            ->assertOk()->assertJsonPath('levels.3.completed', true)->assertJsonPath('achievements.8.earned', true)
            ->assertJsonPath('achievements.8.tier', 'Tuntas');
    }

    public function test_guests_can_only_open_level_one_and_never_write_progress(): void
    {
        $this->post('/login/guest');
        $this->get('/main-menu')
            ->assertOk()
            ->assertSee('Masuk atau buat akun untuk melanjutkan')
            ->assertSee('Pemain Tamu')
            ->assertSee('Profil terkunci');
        $this->get('/game/1')->assertOk()->assertSee('data-progress-url=""', false);
        $this->get('/game/2')->assertRedirect(route('login'))
            ->assertSessionHas('status', 'Masuk atau buat akun untuk melanjutkan ke Level 2 dan Level 3.');
        $this->get('/game/3')->assertRedirect(route('login'));
        $this->postJson('/progress/challenge', ['level' => 2, 'challenge' => 4])->assertOk()->assertJsonPath('saved', false);
        $this->assertDatabaseCount('user_level_progress', 0);
    }

    public function test_switching_from_an_account_to_guest_does_not_keep_the_account_identity(): void
    {
        $this->actingAs(User::factory()->create());
        $this->post('/login/guest');
        $this->assertGuest();
        $this->postJson('/progress/challenge', ['level' => 1, 'challenge' => 1])->assertJsonPath('saved', false);
        $this->assertDatabaseCount('user_level_progress', 0);
    }
}
