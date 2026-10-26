<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Kenali Muhammad Indra dan Muhammad Iqbal Ramadhan, pengembang PyroRescue dari Pendidikan Komputer Universitas Lambung Mangkurat.">
    <title>Pengembang — PyroRescue</title>
    @include('partials.favicon')
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="splash-page developer-page">
    <a class="splash-skip" href="#konten">Lewati navigasi</a>
    <header class="splash-nav">
        <a href="{{ route('home') }}" aria-label="PyroRescue, ke beranda"><img class="splash-brand" src="{{ asset('assets/ui/logo-pyrorescue.png') }}" alt="PyroRescue" width="220" height="62"></a>
        <nav aria-label="Navigasi utama"><a href="{{ route('home') }}">Beranda</a><a href="{{ route('home') }}#tentang">Tentang</a><a href="{{ route('home') }}#materi">Materi</a><a href="{{ route('developers') }}" aria-current="page">Pengembang</a></nav>
        <div class="splash-nav__actions"><a class="splash-register" href="{{ route('register') }}" data-no-page-loader>Daftar</a><a class="splash-login" href="{{ route('login') }}" data-no-page-loader>Masuk <span aria-hidden="true">↗</span></a></div>
    </header>
    <main id="konten">
        <section class="developer-hero" aria-labelledby="developer-title">
            <div class="splash-container developer-hero__content">
                <div>
                    <span class="splash-kicker"><i aria-hidden="true"></i> DI BALIK PETUALANGAN</span>
                    <h1 id="developer-title">Dua pengembang.<br><em>Satu misi.</em></h1>
                    <p>PyroRescue lahir dari semangat membuat belajar Python terasa dekat, aktif, dan menyenangkan melalui petualangan menjaga hutan Kalimantan.</p>
                </div>
                <span class="developer-hero__index" aria-hidden="true">01 / 02</span>
            </div>
        </section>

        <section class="developer-team splash-container" aria-label="Profil tim pengembang">
            <article class="developer-card">
                <div class="developer-card__portrait">
                    <img src="{{ asset('assets/developers/muhammad-indra.webp') }}" alt="Potret Muhammad Indra" width="1086" height="1448" loading="lazy">
                </div>
                <div class="developer-card__copy">
                    <span class="developer-card__number">01 / PENGEMBANG</span>
                    <h2>Muhammad <em>Indra</em></h2>
                    <p class="developer-card__campus">Pendidikan Komputer <span aria-hidden="true">·</span> Universitas Lambung Mangkurat</p>
                    <p>Indra menaruh minat pada pemrograman web dan desain antarmuka yang mudah dipahami. Ia senang mengolah ide menjadi pengalaman digital yang rapi, responsif, dan menyenangkan untuk dijelajahi.</p>
                    <p>Dalam pengembangan game edukasi, ia tertarik memadukan tampilan visual, interaksi, dan alur belajar agar setiap langkah pemain terasa jelas serta bermakna.</p>
                    <div class="developer-card__skills" aria-label="Bidang minat"><span>Web Development</span><span>UI &amp; Interaksi</span><span>Desain Responsif</span></div>
                </div>
            </article>
            <article class="developer-card developer-card--reverse">
                <div class="developer-card__portrait">
                    <img src="{{ asset('assets/developers/muhammad-iqbal-ramadhan.webp') }}" alt="Potret Muhammad Iqbal Ramadhan" width="1106" height="1422" loading="lazy">
                </div>
                <div class="developer-card__copy">
                    <span class="developer-card__number">02 / PENGEMBANG</span>
                    <h2>Muhammad Iqbal <em>Ramadhan</em></h2>
                    <p class="developer-card__campus">Pendidikan Komputer <span aria-hidden="true">·</span> Universitas Lambung Mangkurat</p>
                    <p>Iqbal memiliki ketertarikan pada logika pemrograman web, perancangan sistem, dan cara teknologi membantu proses belajar. Ia menikmati tantangan menyusun fitur yang dapat bekerja dengan baik dari awal hingga akhir.</p>
                    <p>Perhatiannya pada alur permainan dan umpan balik belajar membantu menghadirkan petualangan yang terasa hidup sekaligus memberi ruang bagi pemain untuk mencoba lagi.</p>
                    <div class="developer-card__skills" aria-label="Bidang minat"><span>Logika Aplikasi</span><span>Sistem Web</span><span>Game Edukasi</span></div>
                </div>
            </article>
        </section>

        <section class="splash-invite splash-container developer-invite" aria-labelledby="invite-title">
            <div><span class="splash-kicker">PETUALANGAN BERIKUTNYA</span><h2 id="invite-title">Sekarang giliranmu menjaga hutan.</h2><p>Belajar Python, selesaikan misi, dan lihat dampak dari setiap baris kode.</p></div>
            <a class="splash-button" href="{{ route('login') }}" data-no-page-loader>Mulai Petualangan →</a>
        </section>
    </main>
    <footer class="site-footer"><div><a href="{{ route('home') }}"><img src="{{ asset('assets/ui/logo-pyrorescue.png') }}" alt="PyroRescue" width="165" height="48"></a><p>Belajar Python sambil menjaga hutan Kalimantan.</p></div><nav aria-label="Navigasi footer"><a href="{{ route('home') }}">Beranda</a><a href="{{ route('home') }}#tentang">Tentang</a><a href="{{ route('home') }}#materi">Materi</a><a href="#konten">Kembali ke atas ↑</a></nav><small>© {{ date('Y') }} PyroRescue · Iqbal &amp; Indra</small></footer>
</body>
</html>
