# Perintah Penyelamatan Bekantan Level 3

## Intent

Nama aksi penyelamatan Level 3 harus menyebut objeknya secara jelas bagi pemain
pemula: `selamatkan_bekantan()`, bukan `selamatkan_hewan()`.

## Pendekatan

- Mengganti teks saja ditolak karena contoh yang terlihat tidak akan cocok dengan
  validator.
- Menambah alias lama dipertimbangkan, tetapi ditolak agar materi tidak memiliki
  dua nama untuk satu aksi.
- Dipilih rename menyeluruh pada materi, starter code, autocomplete, validator,
  tes, dan dokumentasi.

## Perilaku

- Challenge 1 dan 2 menggunakan `mundur(1)` ketika api belum padam.
- Challenge 3 menggunakan `kiri(1)` ketika api masih aktif karena checkpoint aman
  berada di kiri.
- Penjelasan umum menyebut alternatif gerak sebagai "mundur atau kiri 1 petak".
- Starter code menampilkan `selamatkan_bekantan()` secara lengkap; pemain tetap
  melengkapi kondisi `if`.
- `selamatkan_hewan()` tidak lagi menjadi perintah Level 3 yang valid.

## Batasan

Tidak mengubah aturan misi, posisi objek, atau kondisi keselamatan penyelamatan.
