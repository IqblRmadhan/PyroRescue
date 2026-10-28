<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Level2PageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function unlockLevelTwo(): void
    {
        $this->actingAs(User::factory()->create());
        foreach ([1, 2, 3, 4] as $challenge) {
            $this->postJson('/progress/challenge', [
                'level' => 1,
                'challenge' => $challenge,
                ...($challenge === 4 ? ['score' => 100] : []),
            ])->assertOk();
        }
    }

    public function test_level_two_requires_a_player_and_is_playable_from_the_menu(): void
    {
        $this->get('/game/2')->assertRedirect(route('login'));
        $this->post(route('login.guest'));
        $this->get('/game/2')->assertRedirect(route('login'));
        $this->unlockLevelTwo();
        $this->get('/main-menu')->assertOk()->assertSee(url('/game/2'), false);
        $this->get('/game/2')->assertOk()
            ->assertSee('class="game-prototype game-workspace game-scale-80 is-page-loading"', false)
            ->assertSee('Menyiapkan cerita Level 2...')
            ->assertSee('Hutan Gambut Berasap')
            ->assertSee('id="level-story"', false)
            ->assertSee('data-level-number="2"', false)
            ->assertSee('Cerita pembuka Level 2')
            ->assertSeeInOrder([
                'assets/story/level2/1.webp',
                'assets/story/level2/2.webp',
                'assets/story/level2/3.webp',
                'assets/story/level2/4.webp',
            ])
            ->assertSee('Setelah menuntaskan misi pertama, anggota PyroRescue tiba di jembatan menuju hutan gambut.')
            ->assertSee('Api sudah menyebar ke beberapa titik. Satu kali semprotan tidak cukup. Gunakan perulangan untuk memadamkan api secara efektif.')
            ->assertDontSee('id="story-audio-toggle"', false)
            ->assertSee('LEWATI CERITA')
            ->assertSee('id="prototype-page" class="prototype-page" inert', false)
            ->assertSee('data-level="2"', false)
            ->assertSee('id="code-editor"', false)
            ->assertSee('id="tutorial-open"', false)
            ->assertSee('id="game-tutorial"', false)
            ->assertSee('id="mission-check"', false)
            ->assertSee('Cek Misi')
            ->assertSee(asset('assets/ui/control-mission-pixel.webp'), false)
            ->assertSee('semprot()')
            ->assertSee('isi_air = 6')
            ->assertSee('for')
            ->assertDontSee('class="game-study__heading"', false)
            ->assertDontSee('class="game-study__flow"', false)
            ->assertDontSee('id="variable-watch-title"', false)
            ->assertDontSee('id="code-explanation-title"', false)
            ->assertDontSee('id="study-tips-title"', false)
            ->assertDontSee('Air sampai di Pos 2');
    }

    public function test_level_two_debug_controls_require_admin_account(): void
    {
        $this->unlockLevelTwo();

        config()->set('app.debug', true);
        $this->get('/game/2')->assertOk()
            ->assertDontSee('id="debug-skip-mission"', false);

        $this->actingAs(User::where('email', 'admin@admin.com')->firstOrFail());
        config()->set('app.debug', false);
        $this->get('/game/2')->assertOk()
            ->assertSee('Debug Level 2')
            ->assertSee('id="debug-previous-mission"', false)
            ->assertSee('id="debug-skip-mission"', false)
            ->assertSee('id="debug-skip-challenge"', false)
            ->assertSee('id="debug-answer"', false);
    }
}
