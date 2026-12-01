<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Kelola dan unduh sertifikat pencapaian level PyroRescue.">
    <title>Sertifikat — PyroRescue</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @include('partials.favicon')
</head>
<body class="profile-page certificates-page">
    @include('game.partials.player-navbar', ['currentNav' => 'certificates', 'isGuest' => false, 'playerName' => $player->name])

    <main class="certificates-main">
        <a class="profile-back-link" href="{{ route('main-menu') }}" data-no-page-loader>← Kembali ke Petualangan</a>

        <section class="certificates-hero" aria-labelledby="certificates-title">
            <div class="certificates-hero__copy">
                <span class="adventure-eyebrow">BUKTI PENCAPAIAN DIGITAL</span>
                <h1 id="certificates-title">Sertifikat PyroRescue</h1>
                <p>Abadikan keberhasilanmu pada setiap level. Setiap sertifikat memiliki nomor unik dan QR untuk memeriksa keasliannya.</p>
            </div>
            <div class="certificates-hero__summary" aria-label="Ringkasan sertifikat">
                <span><strong>{{ $certificates->count() }}</strong><small>Sertifikat terbit</small></span>
                <span><strong>{{ $completedLevels }}</strong><small>Level selesai</small></span>
                <span><strong>3</strong><small>Total level</small></span>
            </div>
        </section>

        <section class="certificates-catalog" aria-labelledby="certificates-catalog-title">
            <div class="certificates-section-heading">
                <div>
                    <span class="adventure-eyebrow">KOLEKSI SERTIFIKAT</span>
                    <h2 id="certificates-catalog-title">Pilih sertifikat level</h2>
                    <p>Sertifikat dapat dibeli setelah level diselesaikan dan selalu tersedia untuk diunduh kembali.</p>
                </div>
                <span class="certificates-price-note">Harga per sertifikat · Rp{{ number_format($price, 0, ',', '.') }}</span>
            </div>

            <div class="certificate-grid certificate-grid--catalog">
                @foreach([1 => ['Tepi Sungai Terbakar', 'Variabel dan operator penugasan', 'VAR'], 2 => ['Hutan Gambut Berasap', 'Perulangan for dan range', 'LOOP'], 3 => ['Suaka Bekantan', 'Percabangan dan logika Python', 'IF']] as $number => [$title, $material, $mark])
                    @php
                        $certificate = $certificates->get($number);
                        $available = $levels[$number]['completed'] || $player->isDebugAdmin();
                        $score = $player->isDebugAdmin() ? 100 : $levels[$number]['score'];
                        $stars = $player->isDebugAdmin() ? 3 : $levels[$number]['stars'];
                    @endphp
                    <article class="certificate-card certificate-card--catalog {{ $certificate ? 'is-issued' : ($available ? 'is-ready' : 'is-locked') }}">
                        <div class="certificate-card__topline">
                            <span class="certificate-card__level">LEVEL 0{{ $number }}</span>
                            <span class="certificate-card__status">{{ $certificate ? '✓ TERBIT' : ($available ? 'SIAP DIBELI' : 'TERKUNCI') }}</span>
                        </div>
                        <span class="certificate-card__mark" aria-hidden="true">{{ $mark }}</span>
                        <h3>{{ $title }}</h3>
                        <p>{{ $material }}</p>

                        @if($certificate)
                            <dl class="certificate-card__meta"><div><dt>Nilai</dt><dd>{{ $certificate->score }}%</dd></div><div><dt>Bintang</dt><dd>{{ $certificate->stars }} / 3</dd></div></dl>
                            <small>{{ $certificate->certificate_number }}<br>Diterbitkan {{ $certificate->issued_at->translatedFormat('d F Y') }}</small>
                            <div class="certificate-card__actions"><a href="{{ route('certificates.show', $certificate) }}">Lihat sertifikat</a><a href="{{ route('certificates.download', $certificate) }}">Unduh PDF</a></div>
                        @elseif($available)
                            <dl class="certificate-card__meta"><div><dt>Nilai</dt><dd>{{ $score }}%</dd></div><div><dt>Bintang</dt><dd>{{ $stars }} / 3</dd></div></dl>
                            <small>Sertifikat digital dengan nomor unik dan verifikasi QR.</small>
                            <a class="certificate-card__primary" href="{{ route('certificates.checkout', $number) }}">Beli sertifikat <span>→</span></a>
                        @else
                            <div class="certificate-card__locked-message"><strong>Selesaikan Level {{ $number }}</strong><span>Sertifikat akan terbuka setelah seluruh misi level ini selesai.</span></div>
                            <a class="certificate-card__level-link" href="{{ route('game.level'.$number) }}">Lihat level →</a>
                        @endif
                    </article>
                @endforeach
            </div>
        </section>

        <section class="certificates-info" aria-label="Informasi sertifikat">
            <div><span>01</span><strong>Selesaikan level</strong><p>Tuntaskan seluruh misi untuk membuka sertifikat.</p></div>
            <div><span>02</span><strong>Konfirmasi data</strong><p>Periksa nama yang akan dicetak sebelum pembayaran.</p></div>
            <div><span>03</span><strong>Unduh dan verifikasi</strong><p>Simpan PDF dan gunakan QR untuk memeriksa keaslian.</p></div>
        </section>
    </main>

    @include('partials.site-footer')
</body>
</html>
