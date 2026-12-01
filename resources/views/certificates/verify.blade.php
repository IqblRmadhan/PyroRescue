<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Verifikasi Sertifikat — PyroRescue</title>@vite(['resources/css/app.css', 'resources/js/app.js'])@include('partials.favicon')</head>
<body class="profile-page certificate-verify-page"><main class="certificate-verification-shell"><section class="certificate-verification-card">
    <span class="certificate-verification-card__badge">✓ VALID</span><h1>Sertifikat PyroRescue Terverifikasi</h1>
    <p>Sertifikat ini tercatat dan dapat diverifikasi di sistem PyroRescue.</p>
    <dl><div><dt>Nama peserta</dt><dd>{{ $certificate->recipient_name }}</dd></div><div><dt>Level</dt><dd>Level {{ $certificate->level->level_number }} · {{ $certificate->level->title }}</dd></div><div><dt>Kompetensi</dt><dd>{{ $competency }}</dd></div><div><dt>Nilai</dt><dd>{{ $certificate->score }}% · {{ $certificate->stars }} dari 3 bintang</dd></div><div><dt>Nomor</dt><dd>{{ $certificate->certificate_number }}</dd></div><div><dt>Diterbitkan</dt><dd>{{ $certificate->issued_at->translatedFormat('d F Y') }}</dd></div></dl>
    <a href="{{ route('home') }}">Kunjungi PyroRescue</a>
</section></main></body></html>
