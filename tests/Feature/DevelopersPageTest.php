<?php

namespace Tests\Feature;

use Tests\TestCase;

class DevelopersPageTest extends TestCase
{
    public function test_developers_page_is_public_and_linked_from_home(): void
    {
        $this->get(route('home'))
            ->assertOk()
            ->assertSee(route('developers'), false);

        $this->get(route('developers'))
            ->assertOk()
            ->assertSee('Muhammad Indra')
            ->assertSee('Muhammad Iqbal Ramadhan')
            ->assertSee('assets/developers/muhammad-indra.webp')
            ->assertSee('assets/developers/muhammad-iqbal-ramadhan.webp')
            ->assertSee('Universitas Lambung Mangkurat');

        $this->assertFileExists(public_path('assets/developers/muhammad-indra.webp'));
        $this->assertFileExists(public_path('assets/developers/muhammad-iqbal-ramadhan.webp'));
    }
}
