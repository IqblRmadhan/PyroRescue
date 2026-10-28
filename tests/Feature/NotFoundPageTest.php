<?php

namespace Tests\Feature;

use Tests\TestCase;

class NotFoundPageTest extends TestCase
{
    public function test_unknown_route_uses_the_pyrorescue_not_found_page(): void
    {
        $this->get('/jalur-yang-tidak-ada')
            ->assertNotFound()
            ->assertSee('404')
            ->assertSee('Jalur ini tidak ditemukan.')
            ->assertSee(route('home'), false)
            ->assertSee(route('login'), false)
            ->assertSee('assets/menu/level-1-island.webp');
    }

    public function test_guest_player_can_return_to_the_adventure_map(): void
    {
        $this->post(route('login.guest'));

        $this->get('/jalur-yang-tidak-ada')
            ->assertNotFound()
            ->assertSee('Buka Peta Petualangan')
            ->assertSee(route('main-menu'), false);
    }
}
