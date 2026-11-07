<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ElevenLabsAudioCommandTest extends TestCase
{
    public function test_audio_command_sends_server_key_and_saves_generated_wav(): void
    {
        $name = 'test-elevenlabs-cue';
        $directory = public_path('assets/audio');
        $target = $directory.'/'.$name.'.wav';

        config()->set('services.elevenlabs.key', 'test-key');
        config()->set('services.elevenlabs.ca_bundle', null);
        config()->set('elevenlabs_audio', [
            'effects' => [$name => ['duration' => 0.5, 'prompt' => 'A short game click.']],
            'music' => [],
        ]);
        Http::fake(['api.elevenlabs.io/*' => Http::response(str_repeat("\x01\x00", 600), 200, [
            'Content-Type' => 'application/octet-stream',
        ])]);

        try {
            $this->artisan('audio:generate-elevenlabs', ['--only' => $name])->assertExitCode(0);

            $this->assertTrue(File::exists($target));
            $this->assertStringStartsWith('RIFF', File::get($target));
            $this->assertSame('WAVE', substr(File::get($target), 8, 4));
            Http::assertSent(fn ($request) => str_contains($request->url(), '/v1/sound-generation?output_format=pcm_22050')
                && $request->hasHeader('xi-api-key', 'test-key')
                && $request['text'] === 'A short game click.'
                && $request['model_id'] === 'eleven_text_to_sound_v2');
        } finally {
            File::delete($target);
        }
    }

    public function test_audio_command_requires_an_api_key_before_making_requests(): void
    {
        config()->set('services.elevenlabs.key', null);
        Http::fake();

        $this->artisan('audio:generate-elevenlabs', ['--only' => 'typing'])->assertExitCode(1);
        Http::assertNothingSent();
    }

    public function test_music_uses_looping_sound_generation_when_music_api_is_unavailable(): void
    {
        $name = 'test-elevenlabs-music';
        $directory = public_path('assets/audio');
        $target = $directory.'/'.$name.'.wav';

        config()->set('services.elevenlabs.key', 'test-key');
        config()->set('services.elevenlabs.ca_bundle', null);
        config()->set('elevenlabs_audio', [
            'effects' => [],
            'music' => [$name => ['duration_ms' => 90_000, 'prompt' => 'An evolving game music loop.']],
        ]);
        Http::fake(function ($request) {
            if (str_contains($request->url(), '/v1/music?')) return Http::response([], 402);
            return Http::response(str_repeat("\x01\x00", 600), 200, ['Content-Type' => 'application/octet-stream']);
        });

        try {
            $this->artisan('audio:generate-elevenlabs', ['--only' => $name])->assertExitCode(0);
            $this->assertTrue(File::exists($target));
            Http::assertSent(fn ($request) => str_contains($request->url(), '/v1/sound-generation?')
                && $request['loop'] === true
                && $request['duration_seconds'] === 30);
        } finally {
            File::delete($target);
        }
    }
}
