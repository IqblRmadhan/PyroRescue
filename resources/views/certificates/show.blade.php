<!DOCTYPE html>
<html lang="id">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{{ $certificate->certificate_number }} — PyroRescue</title>@vite(['resources/css/app.css', 'resources/js/app.js'])@include('partials.favicon')</head>
<body class="profile-page certificate-show-page">
    @include('game.partials.player-navbar', ['currentNav' => 'profile', 'isGuest' => false, 'playerName' => $certificate->recipient_name])
    <main class="certificate-show-shell">
        <div class="certificate-show-actions"><a href="{{ route('certificates.index') }}">← Kembali</a><a class="certificate-download-button" href="{{ route('certificates.download', $certificate) }}">Unduh PDF</a></div>
        @include('certificates.partials.document')
    </main>
    @include('partials.site-footer')
</body>
</html>
