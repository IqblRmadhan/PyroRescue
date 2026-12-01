<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Rekap data pemain PyroRescue untuk kebutuhan pengujian.">
    <title>Data Pengujian — PyroRescue</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @include('partials.favicon')
</head>
<body class="main-menu-page research-data-page">
    <div class="main-menu">
        @include('game.partials.player-navbar', ['currentNav' => 'research-data'])
        <main class="research-data">
            @if(session('status'))
                <p class="research-data__flash" role="status">{{ session('status') }}</p>
            @endif
            <header class="research-data__header">
                <div>
                    <span class="adventure-eyebrow">KHUSUS ADMIN · BACA SAJA</span>
                    <h1>Data pengujian pemain</h1>
                    <p>Ringkasan progres yang sudah tersimpan di database PyroRescue.</p>
                </div>
                <span class="research-data__count">{{ $players->total() }} pemain</span>
            </header>

            <section class="research-data__panel" aria-labelledby="research-table-title">
                <h2 id="research-table-title" class="sr-only">Tabel data pemain</h2>
                <div class="research-data__table-wrap">
                    <table class="research-data__table">
                        <thead>
                            <tr>
                                <th scope="col">Pemain</th>
                                <th scope="col">Posisi terakhir</th>
                                <th scope="col">Skor per level</th>
                                <th scope="col">Waktu aktif</th>
                                <th scope="col">Run</th>
                                <th scope="col">Kesalahan</th>
                                <th scope="col">Hint</th>
                                <th scope="col">Status</th>
                                <th scope="col">Aktivitas terakhir</th>
                                <th scope="col">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse($players as $row)
                                <tr>
                                    <td><strong>{{ $row['name'] }}</strong><small>{{ $row['email'] }}</small></td>
                                    <td>
                                        @if($row['level'])
                                            Level {{ $row['level'] }} · Challenge {{ $row['challenge'] }}
                                        @else
                                            <span class="research-data__empty">Belum bermain</span>
                                        @endif
                                    </td>
                                    <td class="research-data__scores">
                                        @foreach($row['scores'] as $level => $score)
                                            <span>L{{ $level }}: {{ $score === null ? '—' : $score }}</span>
                                        @endforeach
                                    </td>
                                    <td>{{ sprintf('%02d:%02d:%02d', intdiv($row['play_seconds'], 3600), intdiv($row['play_seconds'] % 3600, 60), $row['play_seconds'] % 60) }}</td>
                                    <td>{{ $row['run_attempts'] }}</td>
                                    <td>{{ $row['mistakes'] }}</td>
                                    <td>{{ $row['hints'] }}</td>
                                    <td><span class="research-data__status">{{ $row['status'] }}</span></td>
                                    <td>{{ $row['last_activity']?->timezone('Asia/Makassar')->format('d M Y, H:i') ?? '—' }}</td>
                                    <td>
                                        <form method="POST" action="{{ route('admin.research-data.destroy', $row['id']) }}"
                                              onsubmit="return confirm('Hapus akun {{ addslashes($row['name']) }} beserta seluruh progresnya? Tindakan ini tidak dapat dibatalkan.')">
                                            @csrf
                                            @method('DELETE')
                                            <button class="research-data__delete" type="submit">Hapus akun</button>
                                        </form>
                                    </td>
                                </tr>
                            @empty
                                <tr><td colspan="10" class="research-data__empty-state">Belum ada data pemain.</td></tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
                @if($players->hasPages())
                    <div class="research-data__pagination">{{ $players->links() }}</div>
                @endif
            </section>

            <p class="research-data__note">Waktu aktif hanya dihitung ketika halaman game terlihat. Run, kesalahan, dan hint dijumlahkan dari seluruh level.</p>
        </main>
    </div>
</body>
</html>
