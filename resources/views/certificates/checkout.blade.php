<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Konfirmasi nama dan beli sertifikat level PyroRescue.">
    <title>Beli Sertifikat Level {{ $level->level_number }} — PyroRescue</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @include('partials.favicon')
</head>
<body class="profile-page certificate-checkout-page">
    @include('game.partials.player-navbar', ['currentNav' => 'profile', 'isGuest' => false, 'playerName' => $player->name])
    <main class="certificate-flow">
        <a class="profile-back-link" href="{{ route('certificates.index') }}" data-no-page-loader>← Kembali ke Sertifikat</a>
        <section class="certificate-flow__header">
            <span class="adventure-eyebrow">LANGKAH 1 DARI 2 · KONFIRMASI DATA</span>
            <h1>Sertifikat Level {{ $level->level_number }}</h1>
            <p>Periksa hasil level dan masukkan ulang nama yang akan dicetak. Nama tidak dapat diubah setelah pembayaran berhasil.</p>
        </section>
        @if($errors->any())<div class="profile-errors" role="alert"><strong>Belum dapat melanjutkan:</strong><ul>@foreach($errors->all() as $error)<li>{{ $error }}</li>@endforeach</ul></div>@endif
        <div class="certificate-checkout-grid">
            <article class="certificate-preview-card">
                <span>PYRORESCUE VERIFIED ACHIEVEMENT</span>
                <h2>{{ $level->title }}</h2>
                <p>{{ $level->learning_objective }}</p>
                <dl><div><dt>Nilai</dt><dd>{{ $result['score'] }}%</dd></div><div><dt>Bintang</dt><dd>{{ $result['stars'] }} / 3</dd></div><div><dt>Harga</dt><dd>Rp{{ number_format($price, 0, ',', '.') }}</dd></div></dl>
            </article>
            <form class="profile-card certificate-name-form" method="POST" action="{{ route('certificates.store', $level->level_number) }}">
                @csrf
                <h2>Nama pada sertifikat</h2>
                <p>Gunakan nama lengkap dengan ejaan dan kapitalisasi yang benar.</p>
                <label>Nama lengkap<input name="recipient_name" value="{{ old('recipient_name', $player->name) }}" minlength="3" maxlength="100" autocomplete="name" required></label>
                <label>Ulangi nama lengkap<input name="recipient_name_confirmation" value="{{ old('recipient_name_confirmation') }}" minlength="3" maxlength="100" autocomplete="off" required></label>
                <label class="certificate-confirmation"><input type="checkbox" name="name_is_final" value="1" @checked(old('name_is_final')) required><span>Saya sudah memeriksa nama di atas dan menyetujui nama tersebut dicetak pada sertifikat.</span></label>
                <div class="certificate-order-total"><span>Total pembayaran</span><strong>Rp{{ number_format($price, 0, ',', '.') }}</strong></div>
                <button type="submit">Lanjut Pembayaran</button>
                <small>Pembayaran diproses melalui layanan pembayaran yang aman.</small>
            </form>
        </div>
    </main>
    @include('partials.site-footer')
</body>
</html>
