<article class="certificate-document">
    <div class="certificate-document__border">
        <i class="certificate-document__corner certificate-document__corner--tl" aria-hidden="true"></i>
        <i class="certificate-document__corner certificate-document__corner--tr" aria-hidden="true"></i>
        <i class="certificate-document__corner certificate-document__corner--bl" aria-hidden="true"></i>
        <i class="certificate-document__corner certificate-document__corner--br" aria-hidden="true"></i>
        <header class="certificate-document__header">
            <div class="certificate-document__brandlockup">
                <span class="certificate-document__emblem" aria-hidden="true">PR</span>
                <div><span class="certificate-document__brand">PYRORESCUE</span><small>BELAJAR PYTHON · JAGA HUTAN</small></div>
            </div>
            <span class="certificate-document__header-mark">LEVEL {{ str_pad($certificate->level->level_number, 2, '0', STR_PAD_LEFT) }}</span>
        </header>
        <div class="certificate-document__body">
            <p class="certificate-document__eyebrow">SERTIFIKAT PENCAPAIAN</p>
            <h1>Jejak belajar di <span>PyroRescue</span></h1>
            <p class="certificate-document__intro">Diberikan dengan bangga kepada</p>
            <h2>{{ $certificate->recipient_name }}</h2>
            <p class="certificate-document__statement">atas keberhasilannya menyelesaikan <strong>Level {{ $certificate->level->level_number }} · {{ $certificate->level->title }}</strong> serta menunjukkan pemahaman dalam</p>
            <p class="certificate-document__competency">{{ $competency }}</p>
        </div>
        <div class="certificate-document__stats"><span>Nilai akhir<strong>{{ $certificate->score }}%</strong></span><span>Bintang<strong>{{ $certificate->stars }} / 3</strong></span><span>Level selesai<strong>{{ $certificate->level_completed_at->translatedFormat('d F Y') }}</strong></span></div>
        <footer class="certificate-document__footer">
            <div class="certificate-document__identity"><small>NOMOR SERTIFIKAT</small><strong>{{ $certificate->certificate_number }}</strong><small>Diterbitkan {{ $certificate->issued_at->translatedFormat('d F Y') }}</small></div>
            <div class="certificate-document__signature"><span class="certificate-document__seal" aria-hidden="true">PR</span><strong>Tim PyroRescue</strong><small>Penyelenggara</small></div>
            <div class="certificate-document__verification"><img src="{{ $qrCodeDataUri }}" alt="QR verifikasi sertifikat"><strong>VERIFIKASI DIGITAL</strong><span>Pindai untuk memeriksa keaslian</span></div>
        </footer>
    </div>
</article>
