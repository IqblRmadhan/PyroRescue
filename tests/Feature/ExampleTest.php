<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200)
            ->assertSee('Tuntaskan level.')
            ->assertSee('Rp5.000 per level')
            ->assertSee('QR untuk memeriksa keasliannya')
            ->assertSee('Membeli sertifikat tidak memengaruhi progres');
    }
}
