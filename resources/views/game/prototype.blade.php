@php
    $levelNumber = $levelNumber ?? 1;
    $isLevel2 = $levelNumber === 2;
    $isLevel3 = $levelNumber === 3;
    $hasEvaluation = $levelNumber > 1;
    $levelTitle = $isLevel3 ? 'Suaka Bekantan' : ($isLevel2 ? 'Hutan Gambut Berasap' : 'Tepi Sungai Terbakar');
    $storyScenes = $isLevel3
        ? [
            [
                'image' => 'assets/story/level3/1.webp',
                'alt' => 'Komandan PyroRescue menerima laporan kebakaran dari pos operasi',
                'speaker' => 'KOMANDAN',
                'text' => 'Petugas, angin mendorong api semakin dekat ke Suaka Bekantan! Beberapa jalur terputus dan satwa masih terjebak di dalam hutan.',
            ],
            [
                'image' => 'assets/story/level3/2.webp',
                'alt' => 'Anggota PyroRescue tiba di jalur hutan dan melihat kebakaran dari kejauhan',
                'speaker' => 'TIM PEMADAM',
                'text' => 'Tim PyroRescue sudah tiba, Komandan. Asap menutupi jembatan, tetapi beberapa titik api masih terlihat dari jalur utama.',
            ],
            [
                'image' => 'assets/story/level3/3.webp',
                'alt' => 'Sekelompok bekantan terjebak di tengah kebakaran hutan',
                'text' => 'Dari balik pepohonan terdengar suara bekantan. Mereka terpisah di beberapa pulau dan tidak dapat mencapai Pos Evakuasi sendiri.',
            ],
            [
                'image' => 'assets/story/level3/4.webp',
                'alt' => 'Komandan PyroRescue memberi perintah untuk memulai operasi penyelamatan',
                'speaker' => 'KOMANDAN',
                'text' => 'Gunakan PyroPad untuk membaca kondisi lapangan, pilih jalur aman, padamkan semua api, lalu antar setiap bekantan ke Pos Evakuasi. Mulai operasi!',
            ],
        ]
        : ($isLevel2
        ? [
            [
                'image' => 'assets/story/level2/1.webp',
                'alt' => 'Anggota PyroRescue tiba di jembatan menuju hutan gambut yang terbakar',
                'text' => 'Setelah menuntaskan misi pertama, anggota PyroRescue tiba di jembatan menuju hutan gambut. Di seberang sungai, tanah mulai hangus dan asap muncul dari beberapa arah.',
            ],
            [
                'image' => 'assets/story/level2/2.webp',
                'alt' => 'Kebakaran menyebar di antara pepohonan setelah jembatan',
                'text' => 'Kebakaran kali ini lebih parah. Api telah menyebar ke beberapa titik, menghitamkan pepohonan, dan memenuhi udara dengan asap yang lebih tebal daripada sebelumnya.',
            ],
            [
                'image' => 'assets/story/level2/3.webp',
                'alt' => 'Komandan PyroRescue memberi briefing melalui radio dari pos',
                'speaker' => 'KOMANDAN',
                'text' => 'Api sudah menyebar ke beberapa titik. Satu kali semprotan tidak cukup. Gunakan perulangan untuk memadamkan api secara efektif.',
            ],
            [
                'image' => 'assets/story/level2/4.webp',
                'alt' => 'Anggota PyroRescue memegang PyroPad sebelum memasuki area operasi',
                'speaker' => 'TIM PEMADAM',
                'text' => 'PyroPad siap, Komandan. Kami akan menyeberangi jembatan, menyelesaikan tiga titik latihan, lalu menghadapi satu titik api terakhir.',
            ],
        ]
        : [
            [
                'image' => 'assets/story/level1/scene-1.webp',
                'alt' => 'Mobil pemadam PyroRescue tiba di pos kecil dekat hutan yang terbakar',
                'text' => 'Mobil Tim PyroRescue berhenti di sebuah pos kecil dekat sungai.',
            ],
            [
                'image' => 'assets/story/level1/scene-2.webp',
                'alt' => 'Asap tebal, api hutan, dan burung-burung yang terbang menjauh',
                'text' => 'Langit mulai tertutup asap, suara radio terdengar putus-putus, dan beberapa burung beterbangan keluar dari arah hutan.',
            ],
            [
                'image' => 'assets/story/level1/scene-3.webp',
                'alt' => 'Komandan PyroRescue menyampaikan laporan melalui radio',
                'speaker' => 'KOMANDAN',
                'text' => 'Asap semakin tebal. Tim pemantau menemukan jalur masuk menuju titik api pertama, tapi akses ke sana mulai tertutup.',
            ],
            [
                'image' => 'assets/story/level1/scene-4.webp',
                'alt' => 'Anggota PyroRescue berdiri di depan jalur hutan sambil memegang PyroPad',
                'speaker' => 'TIM PEMADAM',
                'text' => 'PyroPad sudah siap, Komandan. Kami akan masuk melalui jalur hutan dan memadamkan titik api pertama.',
            ],
        ]);
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>PyroRescue - Level {{ $levelNumber }}: {{ $levelTitle }}</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @include('partials.favicon')
</head>
<body class="game-prototype game-workspace game-scale-80 is-page-loading{{ $isLevel3 ? ' game-level3' : '' }}{{ ($isDebugAdmin ?? false) ? ' game-has-debug' : '' }}" data-audio-base-url="{{ asset('assets/audio') }}" style="--icon-sheet: url('{{ asset('assets/ui/icons.webp') }}')">
    @include('partials.page-loader')
    <section id="level-story" class="level-story" role="dialog" aria-modal="true" aria-labelledby="story-title" inert
             data-game-page="prototype-page" data-level-number="{{ $levelNumber }}">
        <h1 id="story-title" class="sr-only">Cerita pembuka Level {{ $levelNumber }}</h1>

        <div class="story-stage">
            <button id="story-skip" class="story-skip" type="button">LEWATI CERITA</button>

            <div class="story-progress" aria-hidden="true">
                <span class="is-active"></span>
                <span></span>
                <span></span>
                <span></span>
            </div>

            @foreach($storyScenes as $scene)
            @php
                $speakerType = match ($scene['speaker'] ?? null) {
                    'KOMANDAN' => 'commander',
                    'TIM PEMADAM' => 'team',
                    default => 'narration',
                };
            @endphp
            <article class="story-slide story-slide--{{ $speakerType }}{{ $loop->first ? ' is-active' : '' }}"
                     data-story-slide @unless($loop->first) hidden @endunless>
                <img src="{{ asset($scene['image']) }}" alt="{{ $scene['alt'] }}">
                <div class="story-dialogue story-dialogue--{{ $speakerType }}">
                    @isset($scene['speaker'])
                    <strong class="story-speaker story-speaker--{{ $speakerType }}">{{ $scene['speaker'] }}</strong>
                    @endisset
                    <p>{{ $scene['text'] }}</p>
                </div>
            </article>
            @endforeach

            <button id="story-next" class="story-next" type="button" aria-label="Lanjut ke adegan berikutnya">
                <span class="story-next__label">LANJUT</span>
                <span class="story-next__arrow" aria-hidden="true"></span>
            </button>

            <p id="story-status" class="sr-only" aria-live="polite">Adegan 1 dari 4</p>
        </div>
    </section>

    <div id="prototype-page" class="prototype-page" inert>
        <main class="game-layout">
            <section class="game-area wood-frame" aria-label="Area game Level {{ $levelNumber }}">
                <div class="game-hud" aria-label="Status permainan">
                    <div id="hud-water" class="hud-counter" aria-label="{{ $hasEvaluation ? 'Isi tangki dan kapasitas air' : 'Isi air dan target' }}" title="{{ $isLevel3 ? 'Isi tangki / kapasitas 5 unit' : ($isLevel2 ? 'Isi tangki / kapasitas 6 unit' : 'Isi air / target') }}">
                        <span class="asset-icon asset-icon--water" aria-hidden="true"></span>
                        <strong><span id="water-count">0</span>/<span id="required-water">{{ $isLevel3 ? '5' : ($isLevel2 ? '6' : '3') }}</span></strong>
                    </div>
                    @if($hasEvaluation)
                    <div id="hud-fire-status" class="hud-fire-status" role="status" aria-live="polite" title="Kebutuhan semprotan api" hidden></div>
                    @endif
                    <div class="hud-health" title="{{ $hasEvaluation ? 'Latihan: kode salah tidak mengurangi HP dan tabrakan mengurangi 5 HP. Evaluasi memakai penalti penuh.' : 'Level 1: kode salah tidak mengurangi HP dan tabrakan mengurangi 5 HP. Tidak ada evaluasi.' }}">
                        <span class="hud-health__badge" aria-hidden="true">
                            <span class="hud-health__icon">&#9829;</span>
                        </span>
                        <div class="hud-health__body">
                            <span class="hud-health__label" aria-hidden="true">STATUS HP</span>
                            <div id="health-bar" class="hud-health__track" role="progressbar" aria-label="HP / nilai permainan"
                                 aria-valuemin="0" aria-valuemax="100" aria-valuenow="100">
                                <span id="health-fill" class="hud-health__fill"></span>
                                <strong class="hud-health__value" aria-hidden="true"><span id="score-value">100</span> / 100</strong>
                            </div>
                        </div>
                    </div>
                    @if($isLevel3)
                    <div id="hud-rescue" class="hud-counter" hidden><span class="asset-icon asset-icon--rescue" aria-hidden="true"></span><strong>SELAMAT <span id="rescued-count">0</span>/3</strong></div>
                    @endif
                </div>

                <div id="game-container" role="img"
                     aria-label="Peta hutan Kalimantan. Gunakan tombol zoom atau cubit dua jari untuk mengatur tampilan peta. Geser untuk menggeser peta; kamera mengikuti pemadam saat kode dijalankan.@if($isDebugAdmin ?? false) Untuk pengujian, tahan Control lalu klik petak jalan untuk teleport.@endif"
                     data-level="{{ $levelNumber }}" data-asset-base-url="{{ asset('assets') }}"
                     data-debug-admin="{{ ($isDebugAdmin ?? false) ? 'true' : 'false' }}"
                     data-has-account="{{ ($saveProgress ?? false) ? 'true' : 'false' }}"
                     data-progress-url="{{ ($saveProgress ?? false) && !($isDebugAdmin ?? false) ? route('progress.challenge') : '' }}"
                     data-activity-url="{{ ($saveProgress ?? false) && !($isDebugAdmin ?? false) ? route('progress.activity') : '' }}"
                     data-checkpoint-url="{{ $isLevel3 && ($saveProgress ?? false) && !($isDebugAdmin ?? false) ? route('progress.level3-checkpoint') : '' }}"
                     data-level3-checkpoint="{{ json_encode($level3Checkpoint ?? null) }}"
                     data-earned-achievements="{{ json_encode($earnedAchievementKeys ?? []) }}"
                     data-resume-challenge="{{ $resumeChallenge ?? 1 }}"></div>

                <div id="damage-overlay" class="game-damage-overlay" aria-hidden="true"></div>

                <div class="game-map-controls" aria-label="Pengaturan dan bantuan game">
                    <button id="mobile-map-controls-toggle" class="mobile-map-controls-toggle" type="button"
                            aria-label="Buka tombol bantuan peta" aria-expanded="false">
                        <span aria-hidden="true">☰</span>
                        <span>Bantuan</span>
                    </button>
                    <button id="mission-focus" class="hint-button hint-button--objective" type="button"
                            aria-label="Lihat tujuan misi di peta" title="Lihat tujuan" disabled>
                        <img class="mission-focus-icon control-pixel-icon" src="{{ asset('assets/ui/control-objective-pixel.webp') }}" alt="" width="36" height="36" aria-hidden="true">
                        <span class="hint-button__label">Lihat Tujuan</span>
                    </button>
                    <button id="mission-check" class="hint-button hint-button--mission-check" type="button"
                            aria-label="Buka penjelasan misi saat ini" aria-disabled="true"
                            title="Datangi titik misi terlebih dahulu" disabled>
                        <img class="hint-button__icon control-pixel-icon" src="{{ asset('assets/ui/control-mission-pixel.webp') }}" alt="" width="36" height="36" aria-hidden="true">
                        <span class="hint-button__label">Cek Misi</span>
                    </button>
                    <div id="game-hint" class="game-hint">
                        <button id="hint" class="hint-button hint-button--help" type="button" aria-label="Buka hint" aria-expanded="false" aria-controls="hint-text">
                            <img class="hint-button__icon control-pixel-icon" src="{{ asset('assets/ui/control-hint-pixel.webp') }}" alt="" width="36" height="36" aria-hidden="true">
                            <span class="hint-button__label">Hint</span>
                        </button>
                        <p id="hint-text" aria-live="polite" hidden>Susun instruksi dari atas ke bawah.</p>
                    </div>
                    <div class="game-settings">
                        <button id="game-settings-toggle" class="hint-button hint-button--settings" type="button"
                                aria-label="Buka pengaturan game" aria-expanded="false" aria-controls="game-settings-menu">
                            <img class="hint-button__icon control-pixel-icon" src="{{ asset('assets/ui/control-settings-pixel.webp') }}" alt="" width="36" height="36" aria-hidden="true">
                            <span class="hint-button__label">Setelan</span>
                        </button>
                        <div id="game-settings-menu" class="game-settings-menu" role="menu" aria-label="Pengaturan game" hidden>
                            <div class="game-settings-menu__heading">
                                <span>PENGATURAN</span>
                                <small>Kontrol permainan</small>
                            </div>
                            <button id="music-toggle" class="game-settings-menu__item" type="button" role="menuitem"
                                    aria-label="Pilih musik game" aria-pressed="true" aria-expanded="false" aria-controls="game-music-panel">
                                <span class="hint-button__icon" aria-hidden="true">&#127925;</span><strong class="hint-button__label">Musik</strong>
                            </button>
                            <div id="game-music-panel" class="music-track-panel music-track-panel--game" role="group" aria-label="Pilihan lagu" hidden>
                                <strong>PILIH LAGU</strong>
                                @foreach([['rimba', 'Jelajah Rimba', 'Petualangan hutan'], ['bara', 'Siaga Bara', 'Aksi penyelamatan'], ['kanopi', 'Lari di Kanopi', 'Ritme hutan cepat']] as [$trackId, $trackTitle, $trackMood])
                                    <button type="button" data-game-music-track="{{ $trackId }}" aria-pressed="false">
                                        <span><b>{{ $trackTitle }}</b><small>{{ $trackMood }}</small></span><span aria-hidden="true">♪</span>
                                    </button>
                                @endforeach
                                <button class="music-track-panel__mute" id="game-music-mute" type="button">Matikan musik</button>
                            </div>
                            <button id="audio-toggle" class="game-settings-menu__item" type="button" role="menuitem"
                                    aria-label="Matikan efek suara dan karakter" aria-pressed="true">
                                <span class="hint-button__icon" aria-hidden="true">&#128266;</span><strong class="hint-button__label">SFX</strong>
                            </button>
                            <button id="reset" class="game-settings-menu__item" type="button" role="menuitem"
                                    aria-label="Ulangi game dari titik awal" disabled>
                                <span aria-hidden="true">&#8635;</span><strong>Ulangi Game</strong>
                            </button>
                            <a class="game-settings-menu__item game-settings-menu__item--exit" href="{{ route('main-menu') }}" role="menuitem">
                                <span aria-hidden="true">&#10140;</span><strong>Keluar ke Menu</strong>
                            </a>
                        </div>
                    </div>
                </div>

            </section>

            <aside class="game-panel wood-frame" aria-label="Challenge dan editor PyroPad">
                <header class="game-panel__context">
                    <div>
                        <span>LEVEL 0{{ $levelNumber }}</span>
                        <strong>{{ $levelTitle }}</strong>
                    </div>
                    <div>
                        <span>MATERI</span>
                        <strong>Python · {{ $isLevel3 ? 'If / Else' : ($isLevel2 ? 'Perulangan' : 'Variabel') }}</strong>
                    </div>
                </header>
                <aside class="movement-command-card" aria-label="Referensi perintah jalan">
                    <strong>Perintah Jalan</strong>
                    <div>
                        <code>atas(n)</code>
                        <code>bawah(n)</code>
                        <code>kiri(n)</code>
                        <code>kanan(n)</code>
                    </div>
                </aside>
                <section class="mission-card mission-card--briefing" aria-labelledby="mission-title">
                    <span class="mission-card__icon" aria-hidden="true">🎯</span>
                    <div class="mission-card__content">
                        <h2 id="mission-title">{{ $isLevel3 ? 'Challenge 1 - Patroli dan Penyelamatan Pertama' : ($isLevel2 ? 'Challenge 1 - Mengenal Semprotan' : 'Challenge 1 - Mengambil Air') }}</h2>
                        <ul id="target-list" class="target-list" aria-label="Target challenge">
                            <li id="target-pump"><span class="target-check" aria-hidden="true"></span>{{ $isLevel3 ? 'Pergi ke Pos Evakuasi' : ($isLevel2 ? 'Ambil 6 unit air di pompa' : 'Pergi ke pompa air') }}</li>
                            @if($isLevel2)
                            <li><span class="target-check" aria-hidden="true"></span>Pergi ke penanda Challenge 1</li>
                            @endif
                            <li id="target-water"><span class="target-check" aria-hidden="true"></span>{{ $isLevel3 ? 'Ikuti penanda submisi aktif' : ($isLevel2 ? 'Padamkan api' : 'Ambil 3 unit air') }}</li>
                        </ul>
                    </div>
                </section>

                <div class="panel-content">
                    <label class="sr-only" for="code-editor">Kode Python untuk PyroPad</label>
                    <div class="code-editor-wrapper">
                        <img class="code-editor-frame" src="{{ asset('assets/ui/pyropad.webp') }}" alt="" aria-hidden="true">
                        <div class="code-editor-screen">
                            <div class="code-line-numbers" aria-hidden="true">
                                <div id="code-line-numbers-content">1.</div>
                            </div>
                            <div class="code-editor-input">
                                <textarea id="code-editor" rows="12" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off"
                                          aria-autocomplete="list" aria-controls="code-suggestions" aria-expanded="false"
                                          aria-describedby="editor-help" placeholder="Tulis kode Python di sini..."></textarea>
                                <ul id="code-suggestions" role="listbox" aria-label="Saran kode" hidden></ul>
                            </div>
                        </div>
                    </div>
                    <p id="editor-help" class="sr-only">
                        Mulai ketik <code>atas(angka)</code>, <code>bawah(angka)</code>, <code>kanan(angka)</code>, <code>kiri(angka)</code>,
                        @if($isLevel3) kondisi, perulangan, dan aksi penyelamatan ditulis sendiri. Shortcut hanya menyediakan empat arah gerak pada peta.
                        @elseif($isLevel2) <code>isi_air = 6</code>, <code>semprot()</code>, <code>for</code>, atau <code>jumlah_semprot</code>.
                        @else <code>isi_air</code>, atau <code>air_pos</code>. @endif
                        Pilih dengan tombol panah dan Enter. Tekan Ctrl dan Space untuk melihat semua pilihan.
                    </p>

                    <div class="game-buttons">
                        <button id="run-code" class="game-action-button game-action-button--run" type="button" disabled>
                            <span aria-hidden="true">&#9654;</span>
                            Run Code
                        </button>
                        <button id="clear-code" class="game-action-button game-action-button--clear" type="button" aria-label="Hapus semua kode di PyroPad" disabled>
                            <span aria-hidden="true">&#128465;</span>
                            Hapus
                        </button>
                    </div>
                    <button id="material-open" class="game-guide-button" type="button"
                            aria-controls="material-dialog" aria-expanded="false">
                        <span aria-hidden="true">&#128214;</span>
                        Baca Materi
                    </button>
                    <p id="code-error" class="code-error" role="alert" hidden></p>
                    <p id="editor-action-status" class="sr-only" role="status"></p>
                </div>
            </aside>
        </main>

        <footer class="game-tutorial-footer">
            <button id="tutorial-open" class="game-tutorial-open" type="button" aria-controls="game-tutorial">
                <span aria-hidden="true">?</span> Cara Bermain
            </button>
        </footer>

        @if($isDebugAdmin ?? false)
        <footer class="game-debug-footer" aria-label="Kontrol debug Level {{ $levelNumber }}">
            <span>Debug Level {{ $levelNumber }} · progres tidak disimpan</span>
            <div>
                <button id="debug-story-toggle" type="button" aria-pressed="false">Nonaktifkan Cerita</button>
                <button id="debug-previous-mission" type="button" title="Kembali satu misi tanpa mengubah pengaturan cerita" disabled>Sebelumnya</button>
                <button id="debug-next-mission" type="button" title="Maju satu misi tanpa mengubah pengaturan cerita" disabled>Berikutnya</button>
                <button id="debug-skip-challenge" type="button" title="Selesaikan challenge aktif tanpa mengubah pengaturan cerita" disabled>Lewati Challenge</button>
                <button id="debug-answer" type="button" disabled>Jawab</button>
            </div>
        </footer>
        @endif

        <noscript>Aktifkan JavaScript untuk menampilkan area game.</noscript>
    </div>

    <div id="game-tutorial" class="level1-tutorial" role="dialog" aria-modal="true" aria-labelledby="level1-tutorial-title" hidden>
        <div class="level1-tutorial__spotlight" aria-hidden="true"></div>
        <div class="level1-tutorial__card">
            <div class="level1-tutorial__topline"><span>CARA BERMAIN</span><button type="button" data-tutorial-skip aria-label="Lewati cara bermain">Lewati ×</button></div>
            <div class="level1-tutorial__heading"><span class="level1-tutorial__mascot" aria-hidden="true"></span><div><span data-tutorial-eyebrow></span><h2 id="level1-tutorial-title" data-tutorial-title></h2></div></div>
            <p data-tutorial-text></p>
            <div class="level1-tutorial__commands" data-tutorial-commands hidden></div>
            <div class="level1-tutorial__note"><span aria-hidden="true">✦</span><span data-tutorial-note></span></div>
            <div class="level1-tutorial__footer"><span data-tutorial-progress></span><div><button type="button" data-tutorial-back>Sebelumnya</button><button type="button" data-tutorial-next>Lanjut</button></div></div>
        </div>
    </div>

    <dialog id="feedback" class="mission-guide{{ $isLevel3 ? ' mission-guide--level3' : '' }}" data-state="instruction" @if($isLevel3) data-speaker="commander" @endif
            aria-labelledby="guide-title" aria-describedby="feedback-message">
        <div class="mission-guide__stage">
            @if($isLevel3)
            <div class="mission-guide__portrait mission-guide__portrait--commander" data-guide-portrait="commander" aria-hidden="true">
                <img src="{{ asset('assets/characters/komandan.webp') }}" alt="" width="1024" height="1536">
            </div>
            @endif
            <div class="mission-guide__portrait{{ $isLevel3 ? ' mission-guide__portrait--player' : '' }}" @if($isLevel3) data-guide-portrait="player" @endif aria-hidden="true">
                <img src="{{ asset('assets/characters/mission-guide.webp') }}" alt="" width="887" height="1774">
            </div>
            <div class="mission-guide__bubble">
                <div class="mission-guide__heading">
                    <span class="mission-guide__name"><span class="mission-guide__badge" aria-hidden="true">&#10022;</span> <span data-guide-speaker-name>{{ $isLevel3 ? 'KOMANDAN' : 'TIM PYRORESCUE' }}</span></span>
                    <span class="mission-guide__role" data-guide-speaker-role>PEMANDU MISI</span>
                </div>
                <div class="mission-guide__copy" role="status" aria-live="polite" aria-atomic="true">
                    <strong id="guide-title">Langkah berikutnya</strong>
                    <div id="feedback-message"></div>
                </div>
                <div class="mission-guide__actions">
                    <button id="feedback-ok" type="button" autofocus>
                        <span id="guide-next-label">Mengerti</span>
                        <span class="mission-guide__arrow" aria-hidden="true">&#10140;</span>
                    </button>
                </div>
            </div>
        </div>
    </dialog>

    <section id="material-dialog" class="material-dialog" role="dialog" aria-modal="true"
             aria-labelledby="material-dialog-title" hidden>
        <div class="material-dialog__card">
            <header class="material-dialog__header">
                <div>
                    <span class="learning-eyebrow">MODUL BELAJAR</span>
                    <h2 id="material-dialog-title">Materi Python</h2>
                </div>
                <button class="material-dialog__close" type="button" data-material-close aria-label="Tutup materi">&times;</button>
            </header>

            <section id="learning-panel" class="learning-panel game-study" aria-label="Materi dan kamus perintah">
                <section class="learning-card">
                    <span class="learning-eyebrow">BELAJAR SAMBIL MENYELAMATKAN</span>
                    @if($isLevel3)
                    <h2>Percabangan: memilih tindakan</h2>
                    <p>Program dapat memilih tindakan berdasarkan kondisi. <code>if</code> menangani kondisi benar (<code>True</code>), sedangkan <code>else</code> menangani kondisi salah (<code>False</code>). <code>elif</code> memeriksa pilihan lain jika kondisi sebelumnya salah. Pada misi, variabel seperti <code>api_padam</code> berasal dari keadaan dunia game dan berubah setelah aksi selesai.</p>
                    @elseif($isLevel2)
                    <h2>Perulangan: mengerjakan aksi berulang</h2>
                    <p>Ketika suatu aksi perlu dilakukan beberapa kali, <code>for</code> dan <code>range()</code> membantu menulis satu blok yang diulang. Level ini berfokus pada <code>for</code>. Setiap <code>semprot()</code> dalam game menghabiskan satu unit air.</p>
                    @else
                    <h2>Variabel, lalu operator</h2>
                    <p>Variabel memberi nama pada nilai agar dapat dibaca dan diubah. Setelah mengenal variabel, pelajari operator untuk menghitung, membandingkan, dan memperbarui nilainya. Di game, <code>isi_air</code> menyimpan persediaan air, sedangkan target setiap misi ada pada checklist.</p>
                    <table class="learning-types">
                        <caption>Contoh nilai yang bisa disimpan variabel di Python</caption>
                        <thead><tr><th scope="col">Jenis</th><th scope="col">Contoh</th><th scope="col">Artinya</th></tr></thead>
                        <tbody>
                            <tr><th scope="row">Integer</th><td><code>jumlah_bibit = 4</code></td><td>Bilangan bulat</td></tr>
                            <tr><th scope="row">String</th><td><code>nama_pos = "Sungai"</code></td><td>Teks dalam tanda petik</td></tr>
                            <tr><th scope="row">Float</th><td><code>suhu = 28.5</code></td><td>Bilangan desimal dengan titik</td></tr>
                            <tr><th scope="row">Boolean</th><td><code>sedang_hujan = True</code></td><td>Benar atau salah</td></tr>
                        </tbody>
                    </table>
                    @endif
                    <ol class="learning-steps" aria-label="Pilih tahapan materi">
                        <li><button type="button" data-lesson-step="1">1. {{ $isLevel3 ? 'if / else' : ($isLevel2 ? 'Semprot' : 'Simpan') }}</button></li>
                        <li><button type="button" data-lesson-step="2">2. {{ $isLevel3 ? 'Perbandingan' : ($isLevel2 ? 'Ulangi' : 'Tambah') }}</button></li>
                        <li><button type="button" data-lesson-step="3">3. {{ $isLevel3 ? 'if bersarang' : ($isLevel2 ? 'Variabel + for' : 'Kirim') }}</button></li>
                    </ol>
                    <div class="learning-lesson" aria-live="polite">
                        <h3 id="lesson-title"></h3>
                        <p class="learning-example-label">Contoh Python umum</p>
                        <code id="lesson-code" class="lesson-code"></code>
                        <p id="lesson-explanation"></p>
                        <p id="lesson-effect" class="lesson-effect"></p>
                    </div>
                    <p class="learning-note">Contoh di atas menjelaskan Python secara umum. PyroPad hanya menerima perintah yang didukung misi. Gunakan checklist, kerangka editor, dan Hint untuk mengerjakan challenge.</p>
                </section>

            </section>

            <footer class="material-dialog__footer">
                <button type="button" data-material-close>Tutup</button>
            </footer>
        </div>
    </section>

    <button id="game-sync-warning" class="game-sync-warning" type="button" hidden>Progres belum tersimpan. Klik untuk mencoba lagi.</button>
    <div id="achievement-icon-library" hidden>
        @foreach($achievements ?? [] as $achievement)
            <span data-achievement-key="{{ $achievement['key'] }}">
                @include('game.partials.achievement-badge', ['kind' => $achievement['key']])
            </span>
        @endforeach
    </div>
    <section id="level-result" class="level-result" role="dialog" aria-modal="true" aria-labelledby="result-title" hidden>
        <div class="level-result__card">
            <div class="level-result__hero">
                <div class="level-result__topline">
                    <span>PYRORESCUE <span aria-hidden="true">/</span> LEVEL {{ str_pad($levelNumber, 2, '0', STR_PAD_LEFT) }}</span>
                    <span class="level-result__topline-mark" aria-hidden="true">✦ MISI PENYELAMATAN</span>
                </div>
                <div class="level-result__heading">
                    <span id="result-eyebrow" class="level-result__eyebrow">HASIL PERMAINAN</span>
                    <h2 id="result-title" tabindex="-1">Level {{ $levelNumber }} Berhasil!</h2>
                </div>
                <div class="level-result__star-stage">
                    <div id="result-stars" class="level-result__stars" role="img" aria-label="0 dari 3 bintang">
                        <span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>
                    </div>
                    <div class="level-result__star-caption">
                        <strong id="result-star-count">3 / 3 bintang</strong>
                        <button id="result-star-replay" type="button" aria-label="Putar ulang animasi bintang" title="Putar ulang animasi bintang">↻ Putar kilau</button>
                    </div>
                </div>
                <div class="level-result__confetti" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
            </div>
            <div class="level-result__content">
                <p id="result-subtitle" class="level-result__subtitle">{{ $hasEvaluation ? 'Hasil evaluasi penyelamatanmu.' : 'Hasil penyelesaian misimu.' }}</p>
                <div class="level-result__summary">
                    <div class="level-result__score"><span>NILAI MISI</span><strong id="result-score">100%</strong><small>Persentase penyelesaian</small></div>
                    <div id="result-reward" class="level-result__reward">
                        <div id="result-badge" class="level-result__badge">
                            @include('game.partials.achievement-badge', ['kind' => [1 => 'supply', 2 => 'shield', 3 => 'rescue'][$levelNumber]])
                        </div>
                        <div><span class="level-result__reward-label">LENCANA PEMBELAJARAN</span><strong id="result-rating"></strong><span id="result-tier" class="level-result__tier"></span></div>
                    </div>
                </div>
                @if($isLevel3)
                <ul class="level3-result-summary"><li>Titik api dipadamkan: 3/3</li><li>Bekantan diselamatkan: 3/3</li><li>Challenge selesai: 3/3</li><li>Evaluasi akhir: LULUS</li></ul>
                @endif
                <details class="level-result__learning"><summary>Konsep Python yang kamu pelajari</summary>
                <p id="result-recap" class="level-result__recap">@if($isLevel3) Kamu menggabungkan variabel, <code>for/range</code>, dan <code>if/else</code> bersama operator perbandingan dan percabangan bersarang untuk menyelamatkan satwa. Tiga level PyroRescue selesai! @elseif($isLevel2) Kamu memakai <code>semprot()</code>, mengulang aksi dengan <code>for/range</code>, lalu menentukan iterasi melalui <code>jumlah_semprot</code>. @else Kamu menyimpan 3 unit di <code>isi_air</code>, menambah 2 unit di Pos 1, menyerahkan 5 unit ke <code>air_pos</code>, lalu mengubah <code>isi_air</code> menjadi 0. @endif</p>
                </details>
                <p id="progress-sync-status" class="progress-sync-status" role="status">{{ ($saveProgress ?? false) ? 'Hasil akan tersimpan di akunmu.' : 'Mode tamu: hasil dan pencapaian tidak disimpan.' }}</p>
                <button id="progress-sync-retry" class="progress-sync-retry" type="button" hidden>Coba simpan lagi</button>
                <div class="level-result__actions">
                    @if($levelNumber === 1 && !($saveProgress ?? false))
                        <a id="next-level-link" href="{{ route('login') }}">Masuk untuk Level 2 <span aria-hidden="true">&rarr;</span></a>
                        <a class="result-register-link" href="{{ route('register') }}">Buat Akun</a>
                    @elseif($levelNumber < 3)
                        <a id="next-level-link" href="{{ route('game.level'.($levelNumber + 1)) }}" data-level-entry="{{ $levelNumber + 1 }}" data-requires-save>Lanjut Level {{ $levelNumber + 1 }} <span aria-hidden="true">&rarr;</span></a>
                    @endif
                    @if($saveProgress ?? false)
                        <a class="result-certificate-link" href="{{ route('certificates.checkout', $levelNumber) }}" @if(!($isDebugAdmin ?? false)) data-requires-save @endif>Sertifikat Level {{ $levelNumber }}</a>
                    @endif
                    <button id="result-replay" type="button">Main Lagi</button>
                    <a href="{{ route('main-menu') }}">Menu Utama</a>
                </div>
            </div>
        </div>
    </section>
</body>
</html>
