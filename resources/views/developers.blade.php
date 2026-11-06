<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Kenali Muhammad Iqbal Ramadhan dan Muhammad Indra, pengembang PyroRescue dari Pendidikan Komputer Universitas Lambung Mangkurat.">
    <title>Pengembang — PyroRescue</title>
    @include('partials.favicon')
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="splash-page developer-page">
    <a class="splash-skip" href="#konten">Lewati navigasi</a>
    @include('partials.public-navbar', ['activePublicNav' => 'developers'])
    <main id="konten">
        <section class="developer-hero" aria-labelledby="developer-title">
            <div class="splash-container developer-hero__content">
                <div>
                    <span class="splash-kicker"><i aria-hidden="true"></i> DI BALIK PETUALANGAN</span>
                    <h1 id="developer-title">Dua pengembang.<br><em>Satu misi.</em></h1>
                    <p>PyroRescue lahir dari semangat membuat belajar Python terasa dekat, aktif, dan menyenangkan melalui petualangan menjaga hutan Kalimantan.</p>
                </div>
                <div class="developer-hero__count" aria-hidden="true"><strong>02</strong><span>pengembang<br>satu tujuan</span></div>
            </div>
        </section>

        <section class="developer-team splash-container" aria-label="Profil tim pengembang">
            <div class="developer-team__intro">
                <div><span class="splash-kicker">TIM DI BALIK PYRORESCUE</span><h2>Ide yang menjadi petualangan.</h2></div>
                <p>Dari logika permainan hingga pengalaman setiap pemain, dua fokus ini bertemu dalam satu hutan yang perlu dijaga.</p>
            </div>
            <article class="developer-card">
                <div class="developer-card__portrait">
                    <img src="{{ asset('assets/developers/muhammad-iqbal-ramadhan.webp') }}" alt="Potret Muhammad Iqbal Ramadhan" width="1106" height="1422" loading="lazy">
                    <span class="developer-card__portrait-label" aria-hidden="true">GAMEPLAY &amp; SISTEM</span>
                </div>
                <div class="developer-card__copy">
                    <span class="developer-card__number">01 / PENGEMBANG</span>
                    <h2>Muhammad <em>Iqbal</em> Ramadhan</h2>
                    <p class="developer-card__campus">Pendidikan Komputer <span aria-hidden="true">·</span> Universitas Lambung Mangkurat</p>
                    <p>Iqbal membangun fondasi teknis dan inti permainan PyroRescue. Kontribusinya mencakup PyroPad, validasi kode Python, alur challenge Level 1–3, scene Phaser, serta hubungan antara jawaban pemain dan aksi di dalam peta.</p>
                    <p>Ia juga mengembangkan panduan misi, cerita, audio, dan logika bersama antarlevel agar pengalaman bermain tetap terarah, konsisten, dan mudah dikembangkan.</p>
                    <div class="developer-card__skills" aria-label="Fokus kontribusi Muhammad Iqbal Ramadhan"><span>Arsitektur &amp; Logika Game</span><span>Phaser &amp; Alur Misi</span><span>Validasi Kode Python</span></div>
                </div>
            </article>
            <article class="developer-card developer-card--reverse">
                <div class="developer-card__portrait">
                    <img src="{{ asset('assets/developers/muhammad-indra.webp') }}" alt="Potret Muhammad Indra" width="1086" height="1448" loading="lazy">
                    <span class="developer-card__portrait-label" aria-hidden="true">PENGALAMAN PEMAIN</span>
                </div>
                <div class="developer-card__copy">
                    <span class="developer-card__number">02 / PENGEMBANG</span>
                    <h2>Muhammad <em>Indra</em></h2>
                    <p class="developer-card__campus">Pendidikan Komputer <span aria-hidden="true">·</span> Universitas Lambung Mangkurat</p>
                    <p>Indra membentuk pengalaman pemain dari halaman awal hingga pengelolaan akun. Kontribusinya meliputi landing page, autentikasi, menu petualangan, tutorial, profil pemain, avatar, preferensi tampilan, dan penyempurnaan navigasi.</p>
                    <p>Ia turut mengerjakan peta, NPC, aset visual, perbaikan bug, dan pemolesan antarmuka agar PyroRescue terasa ramah, responsif, serta nyaman digunakan di berbagai halaman.</p>
                    <div class="developer-card__skills" aria-label="Fokus kontribusi Muhammad Indra"><span>UI/UX &amp; Navigasi</span><span>Akun &amp; Profil Pemain</span><span>Tutorial &amp; Aset Visual</span></div>
                </div>
            </article>
        </section>

        <section class="splash-invite splash-container developer-invite" aria-labelledby="invite-title">
            <div><span class="splash-kicker">PETUALANGAN BERIKUTNYA</span><h2 id="invite-title">Sekarang giliranmu menjaga hutan.</h2><p>Belajar Python, selesaikan misi, dan lihat dampak dari setiap baris kode.</p></div>
            <a class="splash-button" href="{{ route('login') }}" data-no-page-loader>Mulai Petualangan →</a>
        </section>
    </main>
    @include('partials.site-footer')
</body>
</html>
