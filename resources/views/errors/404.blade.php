<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Halaman yang kamu cari tidak ditemukan di PyroRescue.">
    <title>404 - Jalur Tidak Ditemukan | PyroRescue</title>
    @include('partials.favicon')
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="splash-page error-page">
    <a class="splash-skip" href="#konten">Lewati navigasi</a>
    @include('partials.public-navbar', ['activePublicNav' => ''])

    <main id="konten" class="error-main">
        <section class="error-card" aria-labelledby="error-title">
            <div class="error-card__copy">
                <span class="splash-kicker"><i aria-hidden="true"></i> SINYAL JALUR TERPUTUS</span>
                <p class="error-code" aria-label="Kesalahan 404">404</p>
                <h1 id="error-title">Jalur ini tidak ditemukan.</h1>
                <p>Sepertinya kamu keluar dari peta operasi. Halaman mungkin sudah dipindahkan, dihapus, atau alamatnya belum tepat.</p>
                <div class="error-actions">
                    <a class="splash-button" href="{{ route('home') }}">Kembali ke Beranda</a>
                    @if(auth()->check() || session()->has('guest_player'))
                        <a class="error-actions__secondary" href="{{ route('main-menu') }}">Buka Peta Petualangan</a>
                    @else
                        <a class="error-actions__secondary" href="{{ route('login') }}" data-no-page-loader>Mulai Petualangan</a>
                    @endif
                </div>
            </div>

            <div class="error-card__visual" aria-hidden="true">
                <span class="error-card__radar"></span>
                <img src="{{ asset('assets/menu/level-1-island.webp') }}" alt="">
                <span class="error-card__marker"><span>?</span></span>
            </div>
        </section>
    </main>

    @include('partials.site-footer')
</body>
</html>
