<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Level1PageTest extends TestCase
{
    use RefreshDatabase;
    public function test_level_one_and_the_prototype_route_show_the_editor(): void
    {
        $this->get('/game/1')->assertRedirect(route('login'));

        $this->post(route('login.guest'))
            ->assertRedirect(route('main-menu'))
            ->assertSessionHas('guest_player', true);

        $this->get('/main-menu')
            ->assertOk()
            ->assertSee('id="adventure-heading"', false)
            ->assertSee(route('game.level1'), false);

        $this->get('/login')
            ->assertOk()
            ->assertSee('id="login-title"', false);

        $this->get('/game/1')
            ->assertOk()
            ->assertSee('class="game-prototype game-workspace game-scale-80 is-page-loading"', false)
            ->assertSee('Menyiapkan cerita Level 1...')
            ->assertSee('data-audio-base-url=', false)
            ->assertSee('Tepi Sungai Terbakar')
            ->assertSee('id="level-story"', false)
            ->assertSee('assets/story/level1/scene-1.webp')
            ->assertSee('Mobil Tim PyroRescue berhenti di sebuah pos kecil dekat sungai.')
            ->assertSee('LEWATI CERITA')
            ->assertDontSee('id="story-audio-toggle"', false)
            ->assertSee('aria-label="Matikan musik game"', false)
            ->assertSee('aria-label="Matikan efek suara dan karakter"', false)
            ->assertSee('id="game-container"', false)
            ->assertSee('data-has-account="false"', false)
            ->assertSee('Masuk untuk Level 2')
            ->assertSee('href="'.route('register').'"', false)
            ->assertSee('id="code-editor"', false)
            ->assertSee('class="code-editor-frame"', false)
            ->assertSee(asset('assets/ui/pyropad.webp'), false)
            ->assertSee('id="tutorial-open"', false)
            ->assertSee('id="game-tutorial"', false)
            ->assertSee('CARA BERMAIN')
            ->assertSee('id="score-value"', false)
            ->assertSee('class="hud-health__badge"', false)
            ->assertSee('class="hud-health__label"', false)
            ->assertSee('STATUS HP')
            ->assertDontSee('id="mission-stars"', false)
            ->assertSee('id="result-badge"', false)
            ->assertSee('id="code-line-numbers-content"', false)
            ->assertSee('Tulis kode Python di sini...')
            ->assertSee('atas(angka)')
            ->assertSee('bawah(angka)')
            ->assertSee('kanan(angka)')
            ->assertSee('Run Code')
            ->assertSee('id="material-open"', false)
            ->assertSee('id="material-dialog"', false)
            ->assertSee('aria-modal="true"', false)
            ->assertSeeInOrder([
                'id="run-code"',
                'id="material-open"',
                'id="material-dialog"',
            ], false)
            ->assertSee('Hint')
            ->assertSee(asset('assets/ui/control-objective-pixel.webp'), false)
            ->assertSee('id="mission-check"', false)
            ->assertSee(asset('assets/ui/control-mission-pixel.webp'), false)
            ->assertSee(asset('assets/ui/control-hint-pixel.webp'), false)
            ->assertSee(asset('assets/ui/control-settings-pixel.webp'), false)
            ->assertSee('id="music-toggle"', false)
            ->assertSee('id="audio-toggle"', false)
            ->assertSee('id="game-settings-toggle"', false)
            ->assertSee('id="game-settings-menu"', false)
            ->assertSee('Keluar ke Menu')
            ->assertSee('aria-pressed="true"', false)
            ->assertSee('id="reset"', false)
            ->assertSee('id="clear-code"', false)
            ->assertDontSee('id="target-title"', false)
            ->assertSee('id="target-list"', false)
            ->assertDontSee('class="game-study__heading"', false)
            ->assertDontSee('class="game-study__flow"', false)
            ->assertDontSee('id="variable-watch-title"', false)
            ->assertDontSee('id="code-explanation-title"', false)
            ->assertDontSee('id="study-tips-title"', false)
            ->assertSeeInOrder([
                'class="game-map-controls"',
                'id="game-hint"',
                'id="hint" class="hint-button hint-button--help"',
                'id="game-settings-toggle"',
                'id="game-settings-menu"',
                'id="music-toggle"',
                'id="audio-toggle"',
                'id="reset"',
            ], false);

        $this->get('/game-test')->assertOk();
    }

    public function test_level_one_debug_controls_require_admin_account(): void
    {
        $this->post(route('login.guest'));
        config()->set('app.debug', true);
        $this->get('/game/1')->assertOk()
            ->assertDontSee('id="debug-skip-mission"', false);
        $this->actingAs(User::factory()->create());
        $this->get('/game/1')->assertOk()
            ->assertDontSee('id="debug-skip-mission"', false);

        $this->seed();
        $this->actingAs(User::where('email', 'admin@admin.com')->firstOrFail());
        config()->set('app.debug', false);
        $this->get('/game/1')->assertOk()
            ->assertSee('Debug Level 1')
            ->assertSee('id="debug-previous-mission"', false)
            ->assertSee('id="debug-skip-mission"', false)
            ->assertSee('id="debug-skip-challenge"', false)
            ->assertSee('id="debug-answer"', false);
    }
}
