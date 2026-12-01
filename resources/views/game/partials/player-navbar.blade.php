@php
    $navPlayer = $player ?? null;
    $navIsGuest = $isGuest ?? ! $navPlayer;
    $navPlayerName = $playerName ?? $navPlayer?->name ?? 'Pemain Tamu';
    $navCurrent = $currentNav ?? '';
    $menuMusicFile = 'assets/audio/menu-action-loop.wav';
@endphp
<header class="adventure-topbar">
    <a class="adventure-brand" href="{{ route('home') }}" aria-label="PyroRescue, ke beranda">
        <img src="{{ asset('assets/ui/logo-pyrorescue.webp') }}" alt="PyroRescue">
    </a>
    <nav class="adventure-topbar__links" aria-label="Navigasi utama">
        <a @class(['is-current' => $navCurrent === 'adventure']) href="{{ route('main-menu') }}#petualangan" @if($navCurrent === 'profile') data-no-page-loader @endif>Petualangan</a>
        @if($navIsGuest)
            <a href="{{ route('register') }}" aria-label="Profil pemain terkunci, buat akun">
                Profil pemain <span class="menu-profile-lock" aria-hidden="true">🔒</span>
            </a>
        @else
            <a href="{{ route('profile') }}" @class(['is-current' => $navCurrent === 'profile']) @if($navCurrent === 'adventure') data-no-page-loader @endif>Profil pemain</a>
            <a href="{{ route('certificates.index') }}" @class(['is-current' => $navCurrent === 'certificates'])>Sertifikat</a>
        @endif
        @if($navPlayer?->isDebugAdmin())
            <a href="{{ route('admin.research-data') }}" @class(['is-current' => $navCurrent === 'research-data'])>Data Pengujian</a>
        @endif
    </nav>
    <div class="adventure-account">
        <div class="menu-music-control">
            <button class="menu-music-toggle" type="button" data-menu-music-toggle
                    data-music-url="{{ asset($menuMusicFile) }}"
                    aria-label="Pilih musik menu" aria-expanded="false" aria-controls="menu-music-panel">
                <span class="menu-music-toggle__icon" aria-hidden="true">&#127925;</span>
                <span data-menu-music-label>Musik</span>
            </button>
            <div id="menu-music-panel" class="music-track-panel" data-menu-music-panel role="group" aria-label="Pilihan lagu" hidden>
                <strong>PILIH LAGU</strong>
                @foreach([['rimba', 'Jelajah Rimba', 'Petualangan hutan'], ['bara', 'Siaga Bara', 'Aksi penyelamatan'], ['kanopi', 'Lari di Kanopi', 'Ritme hutan cepat']] as [$trackId, $trackTitle, $trackMood])
                    <button type="button" data-music-track="{{ $trackId }}" aria-pressed="false">
                        <span><b>{{ $trackTitle }}</b><small>{{ $trackMood }}</small></span><span aria-hidden="true">♪</span>
                    </button>
                @endforeach
                <button class="music-track-panel__mute" type="button" data-music-mute>Matikan musik</button>
            </div>
        </div>
        <a class="menu-player" href="{{ route($navIsGuest ? 'register' : 'profile') }}" @if($navCurrent === 'adventure' && !$navIsGuest) data-no-page-loader @endif
           aria-label="{{ $navIsGuest ? 'Profil pemain terkunci, buat akun' : 'Profil '.$navPlayerName }}">
            @include('game.partials.player-avatar', ['player' => $navPlayer, 'class' => 'menu-player__avatar'])
            <span><span class="adventure-account__name" title="{{ $navPlayerName }}">{{ $navPlayerName }}</span><small>{{ $navIsGuest ? 'Profil terkunci' : 'Profil pemain' }}</small></span>
        </a>
        <form method="POST" action="{{ route('logout') }}">@csrf<button type="submit">Keluar</button></form>
    </div>
</header>
