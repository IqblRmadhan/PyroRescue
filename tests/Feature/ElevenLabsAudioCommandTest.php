<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ElevenLabsAudioCommandTest extends TestCase
{
    public function test_audio_command_sends_server_key_and_saves_generated_mp3(): void
    {
        $name = 'test-elevenlabs-cue';
        $directory = public_path('assets/audio/elevenlabs');
        $target = $directory.'/'.$name.'.mp3';

        config()->set('services.elevenlabs.key', 'test-key');
        config()->set('services.elevenlabs.ca_bundle', null);
        config()->set('elevenlabs_audio', [
            'effects' => [$name => ['duration' => 0.5, 'prompt' => 'A short game click.']],
            'music' => [],
        ]);
        Http::fake(['api.elevenlabs.io/*' => Http::response('ID3'.str_repeat('a', 1200), 200, [
            'Content-Type' => 'audio/mpeg',
        ])]);

        try {
            $this->artisan('audio:generate-elevenlabs', ['--only' => $name])->assertExitCode(0);

            $this->assertTrue(File::exists($target));
            $this->assertStringStartsWith('ID3', File::get($target));
            Http::assertSent(fn ($request) => str_contains($request->url(), '/v1/sound-generation?output_format=mp3_44100_128')
                && $request->hasHeader('xi-api-key', 'test-key')
                && $request['text'] === 'A short game click.'
                && $request['model_id'] === 'eleven_text_to_sound_v2');
        } finally {
            File::delete($target);
            if (File::isDirectory($directory) && File::files($directory) === []) rmdir($directory);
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
        $directory = public_path('assets/audio/elevenlabs');
        $target = $directory.'/'.$name.'.mp3';

        config()->set('services.elevenlabs.key', 'test-key');
        config()->set('services.elevenlabs.ca_bundle', null);
        config()->set('elevenlabs_audio', [
            'effects' => [],
            'music' => [$name => ['duration_ms' => 90_000, 'prompt' => 'An evolving game music loop.']],
        ]);
        Http::fake(function ($request) {
            if (str_contains($request->url(), '/v1/music?')) return Http::response([], 402);
            return Http::response('ID3'.str_repeat('m', 1200), 200, ['Content-Type' => 'audio/mpeg']);
        });

        try {
            $this->artisan('audio:generate-elevenlabs', ['--only' => $name])->assertExitCode(0);
            $this->assertTrue(File::exists($target));
            Http::assertSent(fn ($request) => str_contains($request->url(), '/v1/sound-generation?')
                && $request['loop'] === true
                && $request['duration_seconds'] === 30);
        } finally {
            File::delete($target);
            if (File::isDirectory($directory) && File::files($directory) === []) rmdir($directory);
        }
    }
}
