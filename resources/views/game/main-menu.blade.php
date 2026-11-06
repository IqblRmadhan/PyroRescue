@php
    $cards = [
        1 => ['title' => 'Tepi Sungai Terbakar', 'image' => 'level-1-island.webp', 'description' => 'Materi Variable'],
        2 => ['title' => 'Hutan Gambut Berasap', 'image' => 'level-2-island.webp', 'description' => 'Materi Perulangan'],
        3 => ['title' => 'Suaka Bekantan', 'image' => 'level-3-island.webp', 'description' => 'Materi Percabangan'],
    ];
    $nextMission = null;
    foreach ($levels as $number => $level) {
        if ($level['unlocked'] && $level['playable'] && !$level['completed']) { $nextMission = $number; break; }
    }
    $selectedLevel = $nextMission ?? 1;
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Pilih petualangan PyroRescue dan belajar Python sambil menjaga hutan Kalimantan.">
    <title>Peta Petualangan — PyroRescue</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @include('partials.favicon')
</head>
<body class="main-menu-page">
    <div class="main-menu">
        @include('game.partials.player-navbar', ['currentNav' => 'adventure'])
        <main>
            @if(session('status'))<p class="menu-flash" role="status">{{ session('status') }}</p>@endif
            <section class="adventure-world" id="petualangan" aria-labelledby="adventure-heading">
                <div class="adventure-world__intro">
                    <span class="adventure-eyebrow">PYRORESCUE / PETA OPERASI</span>
                    <h1 id="adventure-heading">Kodenya kamu tulis.<br><span>Hutannya kamu selamatkan.</span></h1>
                    <p>Tiga misi di Kalimantan. Satu langkah Python membawa perubahan di lapangan.</p>
                </div>
                <div class="adventure-carousel" data-level-carousel data-initial-level="{{ $selectedLevel }}" aria-label="Pilih level petualangan">
                    <button class="adventure-carousel__arrow adventure-carousel__arrow--previous" type="button" data-carousel-previous aria-label="Lihat level sebelumnya"><span aria-hidden="true">‹</span></button>
                    <div class="adventure-carousel__viewport">
                        <div class="adventure-carousel__vortex" aria-hidden="true">
                            <span class="adventure-carousel__vortex-glow"></span>
                            <span class="adventure-carousel__vortex-ring adventure-carousel__vortex-ring--outer"></span>
                            <span class="adventure-carousel__vortex-ring adventure-carousel__vortex-ring--inner"></span>
                        </div>
                        <div class="adventure-islands" data-carousel-track>
                        @foreach($cards as $number => $card)
                            @php
                                $level = $levels[$number];
                                $requiresAccount = $isGuest && $number > 1;
                                $canPlayLevel = !$requiresAccount && $level['unlocked'] && $level['playable'];
                                $position = ($number - $selectedLevel + 3) % 3;
                                $levelStatus = '';
                                if ($requiresAccount) $levelStatus = 'PERLU AKUN';
                                elseif (!$level['unlocked']) $levelStatus = 'TERKUNCI';
                                elseif ($level['completed']) $levelStatus = 'SELESAI';
                                elseif (!$level['playable']) $levelStatus = 'SEGERA HADIR';
                                elseif ($isGuest) $levelStatus = 'MISI TERSEDIA';
                            @endphp
                            <article class="adventure-level {{ !$level['unlocked'] || $requiresAccount ? 'adventure-level--locked' : '' }} {{ $number === 2 ? 'adventure-level--two' : ($number === 3 ? 'adventure-level--three' : '') }} {{ $position === 0 ? 'is-current' : ($position === 1 ? 'is-next' : 'is-previous') }}" data-level="{{ $number }}" aria-labelledby="level-{{ $number }}-title" @if($position !== 0) aria-hidden="true" @endif>
                                <button class="adventure-level__image-wrap" type="button" data-level-image
                                        data-level-title="Level {{ $number }}: {{ $card['title'] }}"
                                        data-level-href="{{ $canPlayLevel ? route('game.level'.$number) : '' }}"
                                        aria-label="{{ $position === 0 ? ($canPlayLevel ? 'Mainkan Level '.$number : ($requiresAccount ? 'Level '.$number.' memerlukan akun' : 'Level '.$number.' belum dapat dimainkan')) : 'Pilih Level '.$number }}"
                                        @if($position !== 0) tabindex="-1" @endif>
                                    <img src="{{ asset('assets/menu/'.$card['image']) }}" alt="">
                                    @if(!$level['unlocked'] || $requiresAccount)
                                        <span class="adventure-level__lock-icon" aria-hidden="true">
                                            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 20v-6a10 10 0 0 1 20 0v6" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><rect x="9" y="20" width="30" height="23" rx="4" fill="currentColor"/><circle cx="24" cy="30" r="3" fill="#143442"/><path d="M24 32v5" stroke="#143442" stroke-width="3" stroke-linecap="round"/></svg>
                                        </span>
                                    @endif
                                </button>
                                <div class="adventure-level__copy">
                                    <span class="adventure-level__number">LEVEL 0{{ $number }}{{ $levelStatus ? ' · '.$levelStatus : '' }}</span>
                                    <h2 id="level-{{ $number }}-title">{{ $card['title'] }}</h2><p>{{ $card['description'] }}</p>
                                    @if($requiresAccount)
                                        <span class="adventure-level__lock">🔒 Masuk atau buat akun untuk melanjutkan</span>
                                        <div class="adventure-account-actions">
                                            <a class="adventure-play" href="{{ route('login') }}">Masuk</a>
                                            <a class="adventure-register-link" href="{{ route('register') }}">Buat akun</a>
                                        </div>
                                    @elseif(!$level['unlocked'])
                                        <span class="adventure-level__lock">🔒 Selesaikan semua misi di Level {{ $number - 1 }}</span>
                                    @elseif($level['playable'])
                                        <a class="adventure-play" href="{{ route('game.level'.$number) }}" data-level-entry="{{ $number }}"><span aria-hidden="true">▶</span> {{ $level['completed'] || $level['challenges'] >= $level['total_challenges'] ? 'Ulangi Level '.$number : ($level['challenges'] > 0 ? 'Lanjutkan Level '.$number : 'Mainkan Level '.$number) }}</a>
                                    @else
                                        <span class="adventure-level__lock menu-coming-soon">Akses terbuka · Game segera hadir</span>
                                    @endif
                                </div>
                            </article>
                        @endforeach
                        </div>
                    </div>
                    <button class="adventure-carousel__arrow adventure-carousel__arrow--next" type="button" data-carousel-next aria-label="Lihat level berikutnya"><span aria-hidden="true">›</span></button>
                    <span class="sr-only" data-carousel-status aria-live="polite"></span>
                </div>
            </section>
            <div class="menu-dashboard">
                <section class="menu-learning" aria-labelledby="learning-heading">
                    <div class="menu-learning__heading">
                        <div><span class="adventure-eyebrow">BEKAL PEMADAM DIGITAL</span><h2 id="learning-heading">Tiga konsep. Tiga aksi nyata.</h2></div>
                        <p>Belajar Python langsung dari keputusan yang kamu ambil saat menjaga hutan.</p>
                    </div>
                    <div class="menu-learning__grid">
                        <article class="menu-learning__item">
                            <span class="menu-learning__index">01 / SIMPAN NILAI</span>
                            <img src="{{ asset('assets/ui/concept-variable.webp') }}" alt="" loading="lazy" width="80" height="80">
                            <h3>Variabel</h3>
                            <p>Atur dan pindahkan persediaan air untuk tim pemadam.</p>
                        </article>
                        <article class="menu-learning__item">
                            <span class="menu-learning__index">02 / ULANGI AKSI</span>
                            <img src="{{ asset('assets/ui/concept-loop.webp') }}" alt="" loading="lazy" width="80" height="80">
                            <h3>Perulangan</h3>
                            <p>Gunakan <code>for</code> untuk menyemprot beberapa titik api.</p>
                        </article>
                        <article class="menu-learning__item">
                            <span class="menu-learning__index">03 / PILIH TINDAKAN</span>
                            <img src="{{ asset('assets/ui/concept-conditional.webp') }}" alt="" loading="lazy" width="80" height="80">
                            <h3>Percabangan</h3>
                            <p>Gunakan <code>if</code> dan <code>else</code> untuk menyelamatkan bekantan.</p>
                        </article>
                    </div>
                </section>
                <section class="menu-resources" id="modul" aria-labelledby="module-heading">
                    <div><span class="adventure-eyebrow">MODUL LAPANGAN</span><h2 id="module-heading">Siapkan bekal sebelum berangkat.</h2><p>Ringkasan variabel, perulangan, dan percabangan selalu siap kamu buka lagi.</p></div>
                    <a class="menu-button" href="{{ route('module.download') }}" download>↓ Unduh Modul PDF</a>
                </section>
            </div>
        </main>
        @include('partials.site-footer')
    </div>
</body>
</html>
