<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('audio:generate-elevenlabs {--list} {--type=} {--only=} {--force}', function () {
    $catalog = config('elevenlabs_audio');
    $typeFilter = $this->option('type');
    $only = $this->option('only');

    if ($typeFilter && !in_array($typeFilter, ['effects', 'music'], true)) {
        $this->error('Gunakan --type=effects atau --type=music.');
        return 1;
    }

    $assets = [];
    foreach (['effects', 'music'] as $type) {
        if ($typeFilter && $type !== $typeFilter) continue;
        foreach ($catalog[$type] as $name => $settings) {
            if ($only && $name !== $only) continue;
            $assets[] = ['type' => $type, 'name' => $name, 'settings' => $settings];
        }
    }

    if (!$assets) {
        $this->error('Nama audio tidak ditemukan. Jalankan --list untuk melihat daftar.');
        return 1;
    }

    $directory = public_path('assets/audio');
    if ($this->option('list')) {
        foreach ($assets as $asset) {
            $status = File::exists($directory.'/'.$asset['name'].'.wav') ? 'sudah ada' : 'belum dibuat';
            $this->line("{$asset['type']} / {$asset['name']}.wav / {$status}");
        }
        return 0;
    }

    $apiKey = trim((string) config('services.elevenlabs.key'));
    if ($apiKey === '') {
        $this->error('Isi ELEVENLABS_API_KEY di .env, lalu jalankan php artisan config:clear.');
        return 1;
    }

    $caBundle = trim((string) config('services.elevenlabs.ca_bundle'));
    if ($caBundle !== '' && !File::exists($caBundle)) {
        $this->error('File ELEVENLABS_CA_BUNDLE tidak ditemukan. Periksa path di .env.');
        return 1;
    }

    $wrapPcmAsWav = static function (string $pcm): string {
        if (strlen($pcm) % 2 !== 0) $pcm = substr($pcm, 0, -1);
        $dataLength = strlen($pcm);
        $header = pack(
            'a4Va4a4VvvVVvva4V',
            'RIFF', 36 + $dataLength, 'WAVE', 'fmt ', 16, 1, 1,
            22_050, 44_100, 2, 16, 'data', $dataLength,
        );
        return $header.$pcm;
    };

    $failed = 0;
    foreach ($assets as $asset) {
        $name = $asset['name'];
        $target = $directory.'/'.$name.'.wav';
        if (File::exists($target) && !$this->option('force')) {
            $this->line("Lewati {$name}: file sudah ada. Gunakan --force untuk membuat ulang.");
            continue;
        }

        if ($asset['type'] === 'effects') {
            $settings = $asset['settings'];
            $endpoint = 'https://api.elevenlabs.io/v1/sound-generation?output_format=pcm_22050';
            $payload = [
                'text' => $settings['prompt'],
                'duration_seconds' => $settings['duration'],
                'loop' => $settings['loop'] ?? false,
                'model_id' => 'eleven_text_to_sound_v2',
            ];
        } else {
            $settings = $asset['settings'];
            $endpoint = 'https://api.elevenlabs.io/v1/music?output_format=pcm_22050';
            $payload = [
                'prompt' => $settings['prompt'],
                'music_length_ms' => $settings['duration_ms'],
                'model_id' => 'music_v1',
                'force_instrumental' => true,
            ];
        }

        $this->line("Membuat {$name}...");
        try {
            $request = Http::withHeaders(['xi-api-key' => $apiKey])
                ->accept('application/octet-stream')
                ->connectTimeout(15)
                ->timeout(180);
            if ($caBundle !== '') $request = $request->withOptions(['verify' => $caBundle]);
            $response = $request->post($endpoint, $payload);

            if (!$response->successful() && $asset['type'] === 'music' && $response->status() === 402) {
                $this->warn("Music API tidak tersedia untuk {$name}; mencoba Sound Effects API sebagai loop musik 30 detik.");
                $fallbackEndpoint = 'https://api.elevenlabs.io/v1/sound-generation?output_format=pcm_22050';
                $fallbackPayload = [
                    'text' => $settings['prompt'],
                    'duration_seconds' => 30,
                    'loop' => true,
                    'prompt_influence' => 0.45,
                    'model_id' => 'eleven_text_to_sound_v2',
                ];
                $response = $request->post($fallbackEndpoint, $fallbackPayload);
            }

            if (!$response->successful()) {
                $this->error("Gagal {$name}: ElevenLabs mengembalikan HTTP {$response->status()}.");
                $failed++;
                continue;
            }

            $pcm = $response->body();
            if (strlen($pcm) < 1000) {
                $this->error("Gagal {$name}: respons PCM terlalu kecil.");
                $failed++;
                continue;
            }
            $audio = $wrapPcmAsWav($pcm);

            File::ensureDirectoryExists($directory);
            if (File::put($target, $audio) === false) {
                $this->error("Gagal {$name}: file audio tidak dapat disimpan.");
                $failed++;
                continue;
            }
            $this->info("Tersimpan: public/assets/audio/{$name}.wav");
        } catch (\Throwable $error) {
            $message = substr(str_replace($apiKey, '[redacted]', $error->getMessage()), 0, 240);
            $this->error("Gagal {$name}: {$message}");
            $failed++;
        }
    }

    return $failed === 0 ? 0 : 1;
})->purpose('Buat musik dan efek suara PyroRescue dengan ElevenLabs');
