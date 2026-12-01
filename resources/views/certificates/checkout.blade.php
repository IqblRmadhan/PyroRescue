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
            <div class="certificate-preview-wrap">
                <p class="certificate-preview-caption"><span>PRATINJAU SERTIFIKAT</span><small>Nama akan mengikuti isian di samping</small></p>
                <article class="certificate-preview-card" aria-label="Pratinjau sertifikat Level {{ $level->level_number }}">
                    <div class="certificate-preview-card__inner">
                        <div class="certificate-preview-card__brand"><span class="certificate-preview-card__monogram" aria-hidden="true">✦</span><span>PYRORESCUE</span></div>
                        <span class="certificate-preview-card__type">SERTIFIKAT PENCAPAIAN · LEVEL {{ str_pad($level->level_number, 2, '0', STR_PAD_LEFT) }}</span>
                        <p class="certificate-preview-card__awarded">Diberikan kepada</p>
                        <h2 data-certificate-name>{{ old('recipient_name', $player->name) }}</h2>
                        <span class="certificate-preview-card__rule" aria-hidden="true"></span>
                        <p class="certificate-preview-card__achievement">atas keberhasilan menyelesaikan <strong>{{ $level->title }}</strong></p>
                        <p class="certificate-preview-card__competency">{{ $level->learning_objective }}</p>
                        <div class="certificate-preview-card__metrics"><span>NILAI <strong>{{ $result['score'] }}%</strong></span><span>BINTANG <strong>{{ $result['stars'] }} / 3</strong></span></div>
                        <span class="certificate-preview-card__foot">BUKTI BELAJAR PYTHON · PYRORESCUE</span>
                    </div>
                </article>
                <p class="certificate-preview-note">Nomor sertifikat dan QR verifikasi muncul setelah pembayaran berhasil.</p>
            </div>
            <form class="profile-card certificate-name-form" method="POST" action="{{ route('certificates.store', $level->level_number) }}">
                @csrf
                <span class="certificate-name-form__eyebrow">DATA PENERIMA · LEVEL {{ str_pad($level->level_number, 2, '0', STR_PAD_LEFT) }}</span>
                <h2>Nama pada sertifikat</h2>
                <p>Periksa penulisan nama lengkapmu. Pratinjau di samping mengikuti isian ini.</p>
                <label>Nama lengkap<input name="recipient_name" value="{{ old('recipient_name', $player->name) }}" minlength="3" maxlength="100" autocomplete="name" required></label>
                <label>Ulangi nama lengkap<input name="recipient_name_confirmation" value="{{ old('recipient_name_confirmation') }}" minlength="3" maxlength="100" autocomplete="off" required></label>
                <label class="certificate-confirmation"><input type="checkbox" name="name_is_final" value="1" @checked(old('name_is_final')) required><span>Saya sudah memeriksa nama di atas dan menyetujui nama tersebut dicetak pada sertifikat.</span></label>
                <div class="certificate-order-total"><span>Total pembayaran</span><strong>Rp{{ number_format($price, 0, ',', '.') }}</strong></div>
                <button type="submit">Lanjut Pembayaran</button>
                <small>Pembayaran melalui Midtrans. Sertifikat dapat diunduh setelah pembayaran berhasil.</small>
            </form>
        </div>
    </main>
    @include('partials.site-footer')
</body>
</html>
