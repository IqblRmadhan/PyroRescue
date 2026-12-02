<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Belajar Python melalui petualangan penyelamatan hutan Kalimantan di PyroRescue.">
    <title>PyroRescue — Belajar Python, Selamatkan Hutan</title>
    @include('partials.favicon')
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="splash-page home-page">
    <a class="splash-skip" href="#beranda">Lewati navigasi</a>
    @include('partials.public-navbar', ['activePublicNav' => 'home'])
    <main id="beranda">
        <section class="splash-hero" aria-labelledby="hero-title">
            <div class="splash-container splash-hero__grid">
                <div class="splash-hero__copy">
                    <span class="splash-kicker"><i aria-hidden="true"></i> PYRORESCUE / PETUALANGAN PYTHON</span>
                    <h1 id="hero-title">Belajar Python.<br><em>Jadi pahlawan<br>hutan.</em></h1>
                    <p>Hutan Kalimantan membutuhkanmu. Jelajahi petanya, tulis kode pertamamu, dan bantu pemadam menyelesaikan misi penyelamatan.</p>
                    <div class="splash-actions"><a class="splash-button" href="{{ auth()->check() ? route('main-menu') : route('login') }}" @guest data-no-page-loader @endguest><span aria-hidden="true">▶</span> {{ auth()->check() ? 'Lanjutkan Permainan' : 'Mulai Petualangan' }}</a><a class="splash-text-link" href="#tentang">Kenali PyroRescue ↓</a></div>
                    <p class="splash-hero__note">Baru belajar coding? Mulai dari satu baris sederhana.</p>
                </div>
                <div class="splash-world home-art" aria-label="Logo PyroRescue dan karakter pemadam hutan">
                    <img class="home-art__logo" src="{{ asset('assets/ui/logo-pyrorescue.webp') }}" alt="PyroRescue" width="580" height="180" fetchpriority="high">
                    <div class="home-art__stage" aria-hidden="true">
                        <div class="home-art__forest"></div>
                        <div class="home-art__glow"></div>
                        <span class="home-art__spark home-art__spark--one"></span>
                        <span class="home-art__spark home-art__spark--two"></span>
                        <span class="home-art__spark home-art__spark--three"></span>
                        <div class="home-mascot"><div class="home-mascot__sprite"></div></div>
                        <div class="home-art__ground"></div>
                    </div>
                    <p class="home-art__caption"><strong>Penjaga Hutan</strong><span>Siap beraksi bersama kode buatanmu</span></p>
                </div>
            </div>
            <div class="splash-hero__bottom splash-container"><span>SEBUAH PETUALANGAN BELAJAR PYTHON</span><a href="#tentang">Kenali PyroRescue ↓</a></div>
        </section>
        <div class="splash-middle">
            <section class="splash-about splash-container" id="tentang" aria-labelledby="about-title">
                <div><span class="splash-kicker">SELAMAT DATANG, PENJAGA HUTAN</span><h2 id="about-title">Kode yang kamu tulis.<br>Aksi yang kamu lihat.</h2></div>
                <div><p>PyroRescue mengajakmu belajar dasar Python melalui misi penyelamatan hutan. Kamu mengarahkan pemadam dengan kode, mengumpulkan air, dan menghadapi titik api.</p><p>Pelajari materinya, coba solusimu, lalu lihat hasilnya langsung di peta. Belum berhasil? Baca feedback dan coba lagi.</p></div>
            </section>
            <section class="splash-lessons splash-container" id="materi" aria-labelledby="lessons-title">
                <div class="splash-section-head"><div><span class="splash-kicker">BEKAL UNTUK MENYELAMATKAN HUTAN</span><h2 id="lessons-title">Mulai sederhana. Terus berkembang.</h2></div><p>Kenali konsep Python<br>melalui tantangan di dalam game.</p></div>
                <div class="splash-lessons__grid">
                    <article><img src="{{ asset('assets/ui/concept-variable.webp') }}" alt="" loading="lazy" width="80" height="80"><span>01 / MATERI VARIABEL</span><h3>Simpan bekalmu</h3><p>Atur dan pindahkan persediaan air dengan variabel agar tim pemadam selalu siap.</p></article>
                    <article><img src="{{ asset('assets/ui/concept-loop.webp') }}" alt="" loading="lazy" width="80" height="80"><span>02 / MATERI PERULANGAN</span><h3>Ulangi aksimu</h3><p>Gunakan perulangan untuk menyemprot titik api berkali-kali dengan kode ringkas.</p></article>
                    <article><img src="{{ asset('assets/ui/concept-conditional.webp') }}" alt="" loading="lazy" width="80" height="80"><span>03 / MATERI PERCABANGAN</span><h3>Tentukan pilihanmu</h3><p>Gunakan kondisi untuk memilih jalan dan menyelamatkan bekantan dengan aman.</p></article>
                </div>
            </section>
            <section class="splash-certificate splash-container" id="sertifikat" aria-labelledby="certificate-title">
                <div class="splash-certificate__preview" aria-hidden="true">
                    <div class="splash-certificate__paper">
                        <span class="splash-certificate__brand">PYRORESCUE</span>
                        <small>SERTIFIKAT PENCAPAIAN</small>
                        <strong>Jejak belajarmu<br>layak dibuktikan.</strong>
                        <i></i>
                        <div><span>Nilai</span><b>100%</b><span>Bintang</span><b>3 / 3</b></div>
                        <em>QR</em>
                    </div>
                </div>
                <div class="splash-certificate__copy">
                    <span class="splash-kicker">BUKTI BELAJAR YANG DAPAT DIVERIFIKASI</span>
                    <h2 id="certificate-title">Tuntaskan level.<br>Bawa pulang pencapaianmu.</h2>
                    <p>Setelah menyelesaikan sebuah level, kamu dapat membeli sertifikat digital sebagai bukti bahwa materi Python telah dituntaskan. Sertifikat mencantumkan nama, level, kompetensi, nilai, bintang, dan tanggal penyelesaian.</p>
                    <ol class="splash-certificate__steps">
                        <li><span>01</span><div><strong>Selesaikan level</strong><small>Sertifikat baru tersedia setelah seluruh misi pada level tersebut selesai.</small></div></li>
                        <li><span>02</span><div><strong>Konfirmasi nama dan pembayaran</strong><small>Periksa nama yang akan dicetak, lalu lakukan pembayaran Rp5.000 per level.</small></div></li>
                        <li><span>03</span><div><strong>Unduh dan verifikasi</strong><small>Setiap sertifikat memiliki nomor unik dan QR untuk memeriksa keasliannya.</small></div></li>
                    </ol>
                    <div class="splash-certificate__note"><strong>Sepenuhnya opsional</strong><span>Membeli sertifikat tidak memengaruhi progres, nilai, atau akses ke level berikutnya.</span></div>
                    <a class="splash-certificate__link" href="{{ auth()->check() ? route('certificates.index') : route('login') }}" @guest data-no-page-loader @endguest>{{ auth()->check() ? 'Lihat sertifikat saya' : 'Mulai belajar untuk mendapat sertifikat' }} <span aria-hidden="true">→</span></a>
                </div>
            </section>
        </div>
        <section class="splash-invite splash-container" aria-labelledby="invite-title"><div><span class="splash-kicker">GILIRANMU MENGAMBIL PERAN</span><h2 id="invite-title">Hutan menunggu pahlawan berikutnya.</h2><p>Mulai dari satu misi, satu baris kode, dan rasa ingin tahu.</p></div><a class="splash-button" href="{{ auth()->check() ? route('main-menu') : route('login') }}" @guest data-no-page-loader @endguest>{{ auth()->check() ? 'Lanjutkan Permainan →' : 'Mulai Petualangan →' }}</a></section>
    </main>
    @include('partials.site-footer')
</body>
</html>
