<?php

namespace Tests\Feature;

use Tests\TestCase;

class MainMenuCarouselTest extends TestCase
{
    public function test_guest_can_browse_levels_but_only_open_level_one(): void
    {
        $this->post(route('login.guest'))->assertRedirect(route('main-menu'));

        $this->get(route('main-menu'))
            ->assertOk()
            ->assertSee('data-level-carousel', false)
            ->assertSee('data-carousel-previous', false)
            ->assertSee('data-carousel-next', false)
            ->assertSee('data-level="1"', false)
            ->assertSee('data-level="2"', false)
            ->assertSee('data-level="3"', false)
            ->assertSee('data-level-image', false)
            ->assertSee('data-level-href="'.route('game.level1').'"', false)
            ->assertSee('aria-hidden="true"', false)
            ->assertSee(route('game.level1'), false)
            ->assertDontSee('data-level-href="'.route('game.level2').'"', false)
            ->assertSee('PERLU AKUN')
            ->assertSee('Masuk atau buat akun untuk melanjutkan')
            ->assertSee('href="'.route('login').'"', false)
            ->assertSee('href="'.route('register').'"', false);
    }
}
