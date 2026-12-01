<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Pembayaran Sertifikat — PyroRescue</title>
    <script src="{{ $snapUrl }}" data-client-key="{{ $clientKey }}"></script>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @include('partials.favicon')
</head>
<body class="profile-page certificate-payment-page" data-snap-token="{{ $purchase->snap_token }}" data-confirm-url="{{ route('certificates.confirm', $purchase) }}">
    <main class="certificate-payment-shell">
        <section class="certificate-payment-card">
            <span class="certificate-payment-card__step">LANGKAH 2 DARI 2 · PEMBAYARAN</span>
            <div class="certificate-payment-card__icon" aria-hidden="true">✓</div>
            <h1>Data sertifikat siap</h1>
            <p><strong>{{ $purchase->recipient_name }}</strong><br>Sertifikat Level {{ $purchase->level->level_number }} · {{ $purchase->level->title }}</p>
            <div class="certificate-order-total"><span>Total</span><strong>Rp{{ number_format($purchase->amount, 0, ',', '.') }}</strong></div>
            <button type="button" data-pay-button>Buka Pembayaran</button>
            <p class="certificate-payment-status" data-payment-status role="status">Klik tombol untuk memilih metode pembayaran.</p>
            <a href="{{ route('certificates.index') }}">Kembali ke sertifikat</a>
        </section>
    </main>
</body>
</html>
