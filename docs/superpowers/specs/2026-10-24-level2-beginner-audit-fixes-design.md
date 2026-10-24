# Perbaikan Audit Pemula Level 2

## Tujuan

Menyelaraskan petunjuk, kamera, validasi, dan evaluasi Level 2 agar pemain pemula selalu menerima arahan yang sesuai dengan keadaan game.

## Keputusan

- Challenge 1 tetap meminta tepat 6 unit air sebelum semprotan pertama.
- Hint rute Challenge 1 mengikuti koordinat map aktif: `kanan(17)`, isi air, `bawah(3)`, lalu `kanan(2)`.
- Kamera memakai target air misi, bukan jumlah semprotan; setelah api evaluasi padam kamera menunjuk FINISH.
- Evaluasi tetap tanpa kisi-kisi jawaban, tetapi target dan feedback menyebut bahwa jumlah perulangan harus berasal dari variabel.
- `range(0)` ditolak dengan pesan yang dapat ditindaklanjuti, dan baris `for` tanpa `:` mendapat pesan khusus.
- Dokumentasi koordinat visual Challenge 2 mengikuti implementasi `(1445,240)`.

## Batasan

- Tidak mengubah jumlah semprotan: C1 = 2, C2 = 4, C3 = 3, evaluasi = 5.
- Tidak mengubah posisi petak interaksi, urutan materi, atau desain visual.
- Tidak menampilkan jawaban kode lengkap pada evaluasi.
- Tidak menambah dependency atau arsitektur baru.

## Pendekatan

Gunakan helper Level 2 yang sudah ada sebagai sumber target air, tambahkan aturan murni untuk memulai penyemprotan C1, lalu pakai aturan tersebut di scene dan kamera. Perluas validator yang ada dengan deteksi kesalahan khusus tanpa mengganti parser terbatasnya.

## Koreksi Audit Lanjutan

- Kamera dan dialog harus memakai satu aturan kebutuhan air berdasarkan sisa semprotan.
- Setelah semprotan sebagian, kamera tetap menunjuk api selama air cukup untuk sisa semprotan.
- C2 yang kehabisan air harus diarahkan kembali ke pompa.
- Pemicu kamera setelah isi ulang aktif ketika air berubah dari belum cukup menjadi cukup untuk sisa semprotan.
- Tes parser C1 harus memakai urutan rute aktual dan tidak mengklaim menguji posisi Phaser.
