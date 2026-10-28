<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Level3PageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function unlockLevelThree(): void
    {
        $this->actingAs(User::factory()->create());
        foreach ([1, 2] as $level) {
            for ($challenge = 1; $challenge <= 4; $challenge++) {
                $this->postJson('/progress/challenge', [
                    'level' => $level,
                    'challenge' => $challenge,
                    ...($challenge === 4 ? ['score' => 100] : []),
                ])->assertOk();
            }
        }
    }

    public function test_level_three_requires_an_unlocked_account_and_shows_the_rescue_briefing(): void
    {
        $this->get('/game/3')->assertRedirect(route('login'));
        $this->post(route('login.guest'));
        $this->get('/game/3')->assertRedirect(route('login'));
        $this->unlockLevelThree();
        $this->get('/main-menu')->assertOk()->assertSee(route('game.level3'), false);
        $response = $this->get('/game/3')->assertOk()->assertSee('Suaka Bekantan')
            ->assertSee('data-level="3"', false)->assertSee(route('progress.challenge'), false)
            ->assertSee('assets/story/level3/1.webp')->assertSee('assets/story/level3/2.webp')
            ->assertSee('assets/story/level3/3.webp')->assertSee('assets/story/level3/4.webp')
            ->assertSee('Petugas, angin mendorong api semakin dekat ke Suaka Bekantan! Beberapa jalur terputus dan satwa masih terjebak di dalam hutan.')
            ->assertSee('Tim PyroRescue sudah tiba, Komandan. Asap menutupi jembatan, tetapi beberapa titik api masih terlihat dari jalur utama.')
            ->assertSee('Dari balik pepohonan terdengar suara bekantan. Mereka terpisah di beberapa pulau dan tidak dapat mencapai Pos Evakuasi sendiri.')
            ->assertSee('Gunakan PyroPad untuk membaca kondisi lapangan, pilih jalur aman, padamkan semua api, lalu antar setiap bekantan ke Pos Evakuasi. Mulai operasi!')
            ->assertDontSee('assets/maps/level3-map.webp')->assertDontSee('assets/story/level2/')
            ->assertDontSee('Beberapa bekantan masih terjebak. Sebagian jalur tertutup asap.')
            ->assertSee('assets/characters/komandan.webp')->assertSee('assets/characters/mission-guide.webp')
            ->assertSee('id="tutorial-open"', false)->assertSee('id="game-tutorial"', false)
            ->assertDontSee('story-portrait--commander')->assertDontSee('story-portrait--player')
            ->assertSee('data-guide-portrait="commander"', false)->assertSee('data-guide-portrait="player"', false)
            ->assertSee('data-guide-speaker-name', false)->assertSee('api_padam')
            ->assertSee('id="required-water">5</span>', false)
            ->assertSee('id="rescued-count"', false)->assertSee('id="hud-water"', false)
            ->assertDontSee('tahan Control lalu klik petak jalan untuk teleport')
            ->assertSee('Bekantan diselamatkan: 3/3')->assertSee('Evaluasi akhir: LULUS')
            ->assertDontSee('Lanjut Level 4');
        $this->assertDoesNotMatchRegularExpression('/data-story-slide[^>]*data-speaker=/', $response->getContent());
    }

    public function test_level_three_unlock_resume_order_and_completion_are_saved(): void
    {
        $this->actingAs(User::factory()->create());
        $this->get('/game/3')->assertRedirect(route('main-menu'));
        $this->postJson('/progress/challenge', ['level' => 3, 'challenge' => 1])->assertForbidden();
        foreach ([1 => 4, 2 => 4] as $level => $total) {
            for ($challenge = 1; $challenge <= $total; $challenge++) {
                $this->postJson('/progress/challenge', [
                    'level' => $level, 'challenge' => $challenge,
                    ...($challenge === 4 ? ['score' => 100] : []),
                ])->assertOk();
            }
        }
        $this->get('/game/2')->assertSee('Lanjut Level 3');
        $this->get('/game/3')->assertOk()->assertSee('data-resume-challenge="1"', false);
        $this->postJson('/progress/challenge', ['level' => 3, 'challenge' => 4])->assertUnprocessable();
        for ($challenge = 1; $challenge <= 3; $challenge++) {
            $this->postJson('/progress/challenge', ['level' => 3, 'challenge' => $challenge])->assertOk()
                ->assertJsonPath('levels.3.completed', false)->assertJsonPath('totalStars', 6);
            $next = $challenge + 1;
            $this->get('/game/3')->assertSee('data-resume-challenge="'.$next.'"', false);
        }
        $this->postJson('/progress/challenge', ['level' => 3, 'challenge' => 4, 'score' => 100])->assertOk()
            ->assertJsonPath('levels.3.completed', true)->assertJsonPath('totalStars', 9)->assertJsonPath('completedLevels', 3)
            ->assertJsonPath('achievements.8.earned', true)->assertJsonPath('achievements.8.tier', 'Emas');
        $this->postJson('/progress/challenge', ['level' => 3, 'challenge' => 4, 'score' => 100])->assertOk()->assertJsonPath('totalStars', 9);
        $this->get('/game/3')->assertSee('data-resume-challenge="1"', false);
    }

    public function test_level_three_has_no_positioning_panel_or_walkable_overlay_ui(): void
    {
        $this->unlockLevelThree();

        $this->get('/game/3')->assertOk()
            ->assertDontSee('data-debug-positioning', false)
            ->assertDontSee('id="debug-object-position"', false)
            ->assertDontSee('Petak merah bisa dilewati')
            ->assertSee('id="mission-focus"', false)
            ->assertSee('Lihat Tujuan')
            ->assertSee('id="mission-check"', false)
            ->assertSee('Cek Misi');
    }

    public function test_level_three_debug_controls_require_admin_account(): void
    {
        $this->unlockLevelThree();

        config()->set('app.debug', true);
        $this->get('/game/3')->assertOk()
            ->assertDontSee('id="debug-previous-mission"', false)
            ->assertDontSee('id="debug-skip-mission"', false)
            ->assertDontSee('id="debug-skip-challenge"', false);

        $this->actingAs(User::where('email', 'admin@admin.com')->firstOrFail());
        config()->set('app.debug', false);
        $this->get('/game/3')->assertOk()
            ->assertSee('id="debug-previous-mission"', false)
            ->assertSee('Sebelumnya')
            ->assertSee('id="debug-skip-mission"', false)
            ->assertSee('Berikutnya')
            ->assertSee('id="debug-skip-challenge"', false)
            ->assertSee('id="debug-answer"', false)
            ->assertSee('Lewati Challenge')
            ->assertSee('progres tidak disimpan');
    }
}
