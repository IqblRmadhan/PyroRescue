# Database PyroRescue

Gunakan MySQL atau MariaDB. phpMyAdmin hanya digunakan untuk melihat dan mengelola database.

Nama database yang disarankan:

```text
pyrorescue_db
```

## Tabel utama

```text
users
levels
challenges
user_level_progress
challenge_attempts
certificate_purchases
certificates
```

Kolom `avatar_character` pada `users` menyimpan pilihan salah satu dari delapan
avatar karakter PyroRescue. Unggah foto pemain tidak digunakan.

## `levels`

Kolom:

```text
id
level_number
title
material
learning_objective
is_active
created_at
updated_at
```

Contoh data:

```text
1 | Tepi Sungai Terbakar | variable
2 | Hutan Gambut Berasap | loop
3 | Suaka Bekantan | if_else
```

## `challenges`

Kolom:

```text
id
level_id
order_number
title
instruction
concept
starter_code
expected_data
hint_1
hint_2
created_at
updated_at
```

`expected_data` memakai JSON sederhana.

Level 1:

```json
{
  "water": 3,
  "must_use_variable": true
}
```

Level 2:

```json
{
  "spray_count": 3,
  "must_use_loop": true
}
```

Level 3:

```json
{
  "condition": "api_padam",
  "must_use_if": true,
  "must_use_else": true
}
```

## `user_level_progress`

Kolom:

```text
id
user_id
level_id
status
completed_at
completed_challenges
level3_checkpoint (JSON nullable)
stars
score
play_seconds
run_attempts
mistake_count
hints_used
last_played_at
created_at
updated_at
```

Status:

```text
locked
unlocked
completed
```

`completed_challenges` menyimpan tiga challenge dan tahap akhir secara berurutan.
Level 1 berakhir di FINISH tanpa evaluasi, sedangkan Level 2 dan 3 memiliki
tahap evaluasi. `score` menyimpan nilai terbaik (0–100) saat level mencapai FINISH.
`stars` bernilai 1 untuk 70–84%, 2 untuk 85–99%, dan 3 untuk 100%.
Nilai hanya menentukan kualitas badge: Tuntas di bawah 70%, Perunggu 70–84%,
Perak 85–99%, dan Emas 100%. Seluruh tahap yang diwajibkan level membuka
level berikutnya tanpa syarat bintang. Hasil terbaik tidak turun saat level diulang.
Pencapaian pada profil pemain dihitung dari progres tersebut. Mode tamu tidak menulis progres
dan hanya dapat memainkan Level 1. Level 2 dan Level 3 memerlukan akun masuk.

Kolom `play_seconds` hanya bertambah saat halaman game terlihat. `run_attempts`
mencatat setiap eksekusi Run, `mistake_count` mencatat validasi atau aksi pemain
yang gagal, dan `hints_used` mencatat setiap hint yang dibuka. Endpoint
`POST /progress/activity` mengirim penambahan metrik secara berkala dan saat
pemain meninggalkan halaman. `last_played_at` menyimpan aktivitas game terakhir.

## `challenge_attempts`

Digunakan untuk assessment sederhana.

Kolom:

```text
id
user_id
challenge_id
submitted_code
syntax_valid
concept_valid
mission_success
created_at
```

## Relasi

```text
Level hasMany Challenge
Level hasMany UserLevelProgress

Challenge belongsTo Level

UserLevelProgress belongsTo User
UserLevelProgress belongsTo Level

ChallengeAttempt belongsTo User
ChallengeAttempt belongsTo Challenge

CertificatePurchase belongsTo User
CertificatePurchase belongsTo Level
CertificatePurchase hasOne Certificate

Certificate belongsTo User
Certificate belongsTo Level
Certificate belongsTo CertificatePurchase
```

## Pembelian dan sertifikat level

`certificate_purchases` menyimpan pesanan Midtrans per pengguna dan level,
termasuk harga, status pembayaran, Snap token, serta snapshot nilai, bintang,
dan waktu penyelesaian. Status yang digunakan adalah `pending`, `paid`,
`failed`, `expired`, `cancelled`, dan `refunded`.

`certificates` dibuat hanya setelah pembayaran berstatus `paid`. Satu pengguna
hanya memiliki satu sertifikat untuk setiap level. Nomor sertifikat dan kode
verifikasi bersifat unik; kode verifikasi dipakai oleh QR pada dokumen PDF.

Akun debug `admin@admin.com` boleh membuat sertifikat semua level untuk
pengujian tanpa menulis `user_level_progress`. Pembelian dan sertifikat tersebut
ditandai `is_debug`, memakai snapshot 100/3 bintang, dan dokumennya menampilkan
label mode pengujian admin.

## Kenapa sederhana?

Karena game hanya memiliki tiga level. Jangan membuat inventory, shop, leaderboard, atau sistem achievement kompleks jika belum diperlukan.

Level 3 menyimpan checkpoint submisi pada level3_checkpoint: challenge, step, posisi, air, semprotan tiap api, satwa di pos/mengikuti, kondisi jalur, evaluasi, percobaan, dan hint. Snapshot challenge lama diabaikan saat resume.
