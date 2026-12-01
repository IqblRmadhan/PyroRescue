<article class="certificate-document">
    <div class="certificate-document__border">
        <i class="certificate-document__corner certificate-document__corner--tl" aria-hidden="true"></i>
        <i class="certificate-document__corner certificate-document__corner--tr" aria-hidden="true"></i>
        <i class="certificate-document__corner certificate-document__corner--bl" aria-hidden="true"></i>
        <i class="certificate-document__corner certificate-document__corner--br" aria-hidden="true"></i>
        <header>
            <span class="certificate-document__emblem" aria-hidden="true">PR</span>
            <span class="certificate-document__brand">PYRORESCUE</span>
            <small>GAME EDUKASI DASAR PEMROGRAMAN PYTHON</small>
        </header>
        <p class="certificate-document__eyebrow">SERTIFIKAT PENCAPAIAN</p>
        <h1>Level {{ $certificate->level->level_number }}</h1>
        <p class="certificate-document__intro">Dengan ini diberikan kepada</p>
        <h2>{{ $certificate->recipient_name }}</h2>
        <p class="certificate-document__statement">atas keberhasilannya menyelesaikan <strong>{{ $certificate->level->title }}</strong> dan menunjukkan kompetensi dalam</p>
        <p class="certificate-document__competency">{{ $competency }}</p>
        <div class="certificate-document__stats"><span>Nilai<strong>{{ $certificate->score }}%</strong></span><span>Bintang<strong>{{ $certificate->stars }} / 3</strong></span><span>Selesai<strong>{{ $certificate->level_completed_at->translatedFormat('d F Y') }}</strong></span></div>
        <footer>
            <div class="certificate-document__identity"><small>NOMOR SERTIFIKAT</small><strong>{{ $certificate->certificate_number }}</strong><small>Diterbitkan {{ $certificate->issued_at->translatedFormat('d F Y') }}</small></div>
            <div class="certificate-document__signature"><span class="certificate-document__seal">✓</span><strong>Tim PyroRescue</strong><small>Penyelenggara</small></div>
            <div class="certificate-document__verification"><img src="{{ $qrCodeDataUri }}" alt="QR verifikasi sertifikat"><strong>VERIFIKASI DIGITAL</strong><span>Pindai untuk memeriksa keaslian</span></div>
        </footer>
    </div>
</article>
