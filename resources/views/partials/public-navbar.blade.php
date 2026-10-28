@php($activePublicNav = $activePublicNav ?? 'home')
<header class="adventure-topbar public-topbar">
    <a class="adventure-brand" href="{{ route('home') }}" aria-label="PyroRescue, ke beranda">
        <img src="{{ asset('assets/ui/logo-pyrorescue.webp') }}" alt="PyroRescue">
    </a>
    <nav class="adventure-topbar__links" aria-label="Navigasi utama">
        <a href="{{ route('home') }}#beranda" @class(['is-current' => $activePublicNav === 'home'])>Beranda</a>
        <a href="{{ route('home') }}#tentang">Tentang</a>
        <a href="{{ route('home') }}#materi">Materi</a>
        <a href="{{ route('developers') }}" @class(['is-current' => $activePublicNav === 'developers'])>Pengembang</a>
    </nav>
    <div class="adventure-account public-topbar__actions">
        <a class="public-topbar__register" href="{{ route('register') }}" data-no-page-loader>Daftar</a>
        <a class="public-topbar__login" href="{{ route('login') }}" data-no-page-loader>Masuk <span aria-hidden="true">↗</span></a>
    </div>
</header>
