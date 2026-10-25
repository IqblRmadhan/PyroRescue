# Rancangan Story Level 3

## Tujuan

Menyamakan pembuka Level 3 dengan pola visual Level 1 dan Level 2: empat ilustrasi penuh dengan narasi singkat yang mengalir, tanpa potret karakter tambahan pada story.

## Ruang Lingkup

- Gunakan `public/assets/story/level3/1.webp` sampai `4.webp` secara berurutan.
- Gunakan empat adegan dengan dialog dan narasi berikut:
  1. "Petugas, angin mendorong api semakin dekat ke Suaka Bekantan! Beberapa jalur terputus dan satwa masih terjebak di dalam hutan."
  2. "Tim PyroRescue sudah tiba, Komandan. Asap menutupi jembatan, tetapi beberapa titik api masih terlihat dari jalur utama."
  3. "Dari balik pepohonan terdengar suara bekantan. Mereka terpisah di beberapa pulau dan tidak dapat mencapai Pos Evakuasi sendiri."
  4. "Gunakan PyroPad untuk membaca kondisi lapangan, pilih jalur aman, padamkan semua api, lalu antar setiap bekantan ke Pos Evakuasi. Mulai operasi!"
- Tulis teks alternatif yang menggambarkan isi setiap ilustrasi.
- Hapus atribut speaker dan potret tambahan hanya dari story Level 3.
- Pertahankan dialog pemandu selama gameplay Level 3 dan seluruh story Level 1/2 tanpa perubahan.

## Pendekatan

- Dipilih: mengikuti struktur data story Level 1/2 di `prototype.blade.php`, karena perubahan kecil, konsisten, dan tidak memerlukan JavaScript atau komponen baru.
- Tidak dipilih: mempertahankan potret Komandan/Pemain di atas ilustrasi, karena bertentangan dengan permintaan tampilan gambar penuh seperti Level 1/2.
- Tidak dipilih: membuat view atau komponen story khusus Level 3, karena menambah abstraksi yang belum diperlukan.

## Batasan

- Tidak mengubah gameplay, validator, progres, tutorial, maupun aset.
- Tidak menambahkan package.
- Story tetap terdiri dari empat adegan dan memakai navigasi yang sudah ada.

