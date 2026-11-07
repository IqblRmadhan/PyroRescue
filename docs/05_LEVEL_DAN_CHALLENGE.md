# Level dan Challenge PyroRescue

# Level 1 - Variabel Persediaan Air

Level 1 mengajarkan assignment, operator gabungan `+=`, pertambahan, dan perubahan nilai variabel. Kapasitas tangki 5 unit. Semua kode diperiksa oleh validator terbatas, tanpa menjalankan Python bebas.

### Challenge 1 - Mengambil Air

Datangi pompa dan isi tiga unit dengan kode berikut:

```python
isi_air = 3
```

Kisi-kisi PyroPad menampilkan isi_air = ... untuk dilengkapi pemain.
Target challenge adalah tepat 3 unit, tetapi pompa tetap menerima assignment 0–5 agar pemain dapat melihat akibat nilai yang berbeda. Nilai yang belum tepat tidak menyelesaikan challenge dan dapat diganti lewat Run berikutnya. Nilai di atas 5 ditolak tanpa mengurangi HP. Setiap unit yang benar-benar ditambahkan menjalankan satu animasi serta audio pompa dan air.

### Challenge 2 - Menambah Air di Pos 1

Bawa tiga unit ke penanda Pos 1, lalu jalankan:

```python
isi_air += 2
```

`+=` membaca nilai lama 3, menambah 2, kemudian menyimpan hasil 5 kembali. Variabel harus berisi nilai sebelum `+=` digunakan. Tambahan lebih dari 2 ditolak tanpa mengurangi HP agar tangki tidak melewati 5 unit. PyroPad Level 1 menampilkan bentuk ini sebagai cara utama; validator masih menerima bentuk panjang `isi_air = isi_air + 2` untuk kode lama. Kedatangan di Pos 1 saja belum menyelesaikan challenge.

### Challenge 3 - Pasok Air ke Pos 2

Bawa lima unit ke penanda Pos 2 dan jalankan tiga baris berurutan dalam satu Run:

```python
air_pos = 0
air_pos += isi_air
isi_air = 0
```

`air_pos += isi_air` menambahkan 5 ke nilai awal 0, menghasilkan 5. Tanpa `air_pos = 0` terlebih dahulu, operator `+=` tidak memiliki nilai lama untuk dibaca. Penambahan tidak mengosongkan `isi_air`, sehingga baris terakhir diperlukan. Validator masih menerima urutan lama `air_pos = isi_air` diikuti `isi_air = 0` untuk kode tersimpan. Kisi-kisi editor menampilkan urutan tiga baris, sedangkan Baca Materi menjelaskan konsep dengan contoh lain tanpa menampilkan jawaban lengkap.

### FINISH (tanpa evaluasi)

Capai FINISH setelah tiga challenge selesai. Level 1 tidak memiliki evaluasi,
sehingga pemain cukup memakai perintah gerak dan tidak menulis ulang assignment
air di FINISH. Tidak ada kisi-kisi pada tahap FINISH.
Checkpoint C2 membawa 3 unit dari pompa; checkpoint C3 membawa 5 unit dari Pos 1.
FINISH hanya memastikan seluruh challenge Level 1 sudah selesai. Sepanjang
Level 1, kesalahan kode tidak mengurangi HP, termasuk percobaan mengambil atau
menambahkan air melebihi target. Tabrakan mengurangi 5 HP. Marker merah hanya
menampilkan tujuan challenge aktif; marker pompa tetap tersedia.

# Level 2 — Hutan Gambut Berasap

## Materi
Perulangan `for`.

## Tujuan Pembelajaran
Pemain mampu menggunakan `for` dan `range()` untuk menjalankan aksi berulang sesuai kebutuhan misi.

## Misi
Memadamkan beberapa titik api dengan jumlah penyemprotan sesuai kebutuhan.
Dekat jalan setelah jembatan terdapat pompa air tanpa lapisan latar tambahan
di atas gambar peta. Di penanda bawah pompa, pemain diminta mengisi tangki
dengan enam unit air. Editor dibiarkan kosong agar pemain mengetik kodenya sendiri.
Enam unit awal dipakai untuk dua semprotan di C1 dan empat di C2. Setelah
tangki kosong, pemain mengisi ulang tiga unit di pompa bawah sebelum C3.
Rute awal menuju pompa adalah `kanan(17)`; dari pompa menuju C1 adalah
`bawah(3)` lalu `kanan(2)`.
Setiap `semprot()` mengurangi `isi_air` satu unit menurut aturan game.
Pompa menerima assignment sebagian sampai kapasitas enam unit. Contohnya,
`isi_air = 3` menghasilkan `3/6`; menjalankan nilai yang sama lagi tetap `3/6`
karena assignment mengganti nilai. Nilai lebih dari enam ditolak.

Pemandu hanya memberi arahan perjalanan saat pemain belum tiba di lokasi.
Dialog pemandu membahas challenge baru setelah pemain menginjak penanda merah api.
Tombol Baca Materi tetap tersedia sepanjang challenge latihan agar pemain dapat
mempelajari konsep sebelum dan sesudah tiba di api. Tombol disembunyikan saat evaluasi.
Setelah C1–C3 selesai, satu feedback menjelaskan hasil kode sekaligus
mengarahkan pemain ke titik berikutnya; tidak ada dialog sukses terpisah.
Kotak kisi-kisi di dalam dialog tidak ditampilkan. Editor tetap kosong di pompa,
sedangkan kerangka kode pemadaman diisikan saat pemain tiba di titik api.

### Challenge 1 — Mengenal Semprotan (area tengah)

```python
semprot()
semprot()
```

Api membutuhkan **2 semprotan**. Gunakan sprite `LEVEL2-C1.webp`.
Sebelum semprotan pertama C1, pemain wajib mengisi tangki tepat enam unit;
jumlah yang lebih sedikit ditolak dengan arahan kembali ke pompa. Materi C1 membahas
bahwa satu `semprot()` memanggil satu aksi dan air berkurang otomatis.

### Challenge 2 — Mengulang Semprotan (kanan atas)

```python
for i in range(4):
    semprot()
```

Api membutuhkan **4 semprotan**, dengan `for/range`. Materi yang muncul di C2
membedah `for`, penghitung, `range()`, tanda `:`, dan indentasi blok melalui contoh Python umum yang berbeda dari jawaban challenge.
Pemain dapat menekan Tab untuk membuat indentasi pada baris setelah tanda `:`.
Gunakan sprite `LEVEL2-C2.webp`.

### Challenge 3 — Variabel + Perulangan (kanan bawah)

```python
jumlah_semprot = 3

for i in range(jumlah_semprot):
    semprot()
```

Materi yang muncul di C3 menjelaskan bahwa `jumlah_semprot` menyimpan angka
yang kemudian dibaca oleh `range()` untuk menentukan banyaknya perulangan.
Sebelum menuju api C3, pemain mengikuti jalan ke pompa bawah dan mengisi ulang
tiga unit air. Pompa bawah ini digunakan kembali pada evaluasi.

### Evaluasi

Api latihan ketiga membutuhkan **3 semprotan** dan memakai sprite `LEVEL2-C3.webp`.
Setelah tiga api latihan padam, pemain mengikuti jalan bawah ke area evaluasi.
Di sana tersedia pompa kedua dan satu api terakhir dengan sprite
`LEVEL2-EVAL.webp`. Pompa kedua berada di rumput sebelah kiri jalan bawah dan
tetap memakai kapasitas tangki enam unit. Pemain mengambil minimal 5 unit air,
memakai variabel `jumlah_semprot` bersama `for/range()` untuk memadamkannya,
lalu menuju petak FINISH. Panel materi, kamus, dan tombol Hint disembunyikan
selama evaluasi. Rekomendasi Ctrl+Space tetap tersedia, tetapi hanya berisi
urutan gerak `atas`, `bawah`, `kanan`, dan `kiri`. Nilai dan bintang dihitung
setelah FINISH dicapai. Checklist evaluasi menyebut bahwa jumlah perulangan
harus berasal dari variabel tanpa menampilkan susunan jawaban lengkap.

Nomor file sprite mengikuti urutan challenge: C1 di tengah = 2 semprotan,
C2 di kanan atas = 4 semprotan, C3 di kanan bawah = 3 semprotan, dan
`LEVEL2-EVAL.webp` untuk evaluasi = 5 semprotan.

Gerakan memakai `atas(n)`, `bawah(n)`, `kanan(n)`, dan `kiri(n)` seperti Level 1.
Semprotan hanya bekerja pada penanda api aktif. Semprotan yang kurang tetap
mengurangi kebutuhan api; Run berikutnya melanjutkan dari keadaan itu. Jumlah
semprotan yang melebihi sisa kebutuhan ditolak sebelum aksi berjalan. Reset
mengembalikan posisi dan api challenge aktif ke checkpoint, sementara api
challenge sebelumnya tetap padam. C2 harus memakai loop, sedangkan C3 harus
memakai `jumlah_semprot` dalam `range()` pada setiap Run yang menyemprot.
Baris `for` tanpa tanda `:` dan `range(0)` mendapat feedback khusus agar
pemain mengetahui bagian yang perlu diperbaiki. Satu blok `for` hanya menerima
satu baris `semprot()`; banyaknya aksi ditentukan oleh nilai di dalam `range()`.
Jika pemain sudah melakukan sebagian penyemprotan, dialog api dan pompa
menampilkan jumlah yang masih diperlukan, bukan mengulang target awal.
Kebutuhan api aktif ditampilkan pada HUD sebagai ikon api. Satu ikon meredup
setelah setiap semprotan berhasil, termasuk pada evaluasi.
Label peta memakai nama lengkap **CHALLENGE 1**, **CHALLENGE 2**,
**CHALLENGE 3**, dan **EVALUASI AKHIR**. Label Challenge 2 muncul di bawah
objek dengan panah mengarah ke atas agar tidak terpotong oleh tepi atas peta.
Checkpoint C2 mengembalikan empat unit air, checkpoint C3 memulai dengan tangki kosong,
dan checkpoint evaluasi memulai dengan tangki kosong di jalan sebelah pompa
kedua.

Pada tiga challenge latihan Level 2, kesalahan kode tidak mengurangi HP agar
pemain bebas mencoba. Tabrakan mengurangi 5 HP. Evaluasi memakai aturan penuh:
kesalahan kode mengurangi 5 HP dan tabrakan mengurangi 10 HP.

---

# Level 3 - Operasi Penyelamatan Satwa

Acuan aktif: [Alur Gameplay Level 3 Lengkap](PyroRescue_Alur_Gameplay_Level_3_Lengkap.md).
Dokumen ini menggantikan alur lama satu habitat dan assignment status_bekantan.

- Kapasitas tangki 5. C1 mengambil 4, api pertama memakai 2; C2 isi ulang 5,
  api kedua memakai 3; C3 isi ulang 5 untuk evaluasi dengan 4 semprotan.
- Semua pengisian Level 3 memakai satu pompa di persimpangan tengah. Pompa
  dekat rumah evakuasi tidak digunakan atau ditampilkan. Petak pompa (22,18)
  bertanda biru dan petak keputusan persimpangan (24,18) bertanda merah.
- C1: pos, pompa, keputusan jalur, pemadaman, keputusan penyelamatan, antar ke pos.
- C2: menara, pemeriksaan air kurang/cukup/sama, isi ulang, pemadaman dengan
  percabangan dan for, if bersarang untuk satwa, antar ke pos.
- C3: satu titik pemeriksaan di persimpangan, keputusan `if/elif/else`,
  pemeriksaan habitat dengan kondisi bersarang, isi ulang, checkpoint evaluasi.
  Kabut bawah disorot lalu menghilang sebelum kabut atas dan kanan muncul.
  Pusat persimpangan berbentuk tanda tambah di (24,12) tetap aman, sedangkan
  kabut menutup jalan di utara dan timurnya. `jalur_atas_aman` bernilai False dan
  `jalur_kiri_aman` bernilai True, sehingga `kiri(2)` langsung melanjutkan
  pemain ke misi habitat tanpa titik pemeriksaan tambahan. Ketika api habitat
  masih aktif, pemain memakai `kiri(1)` menuju checkpoint aman di (19,4).
  Di habitat, `bekantan_terjebak`, `jalur_aman`, lalu `api_padam` diperiksa berurutan. Kondisi
  berbahaya memakai `kiri(1)` menuju checkpoint yang sama. Bekantan ketiga belum
  dievakuasi.
- Evaluasi: uji jalur berbahaya, satwa bebas, air kurang, air cukup, dan api
  sudah padam. Seluruh kasus wajib lolos sebelum kode mengubah map.
- Bekantan mengikuti pemain, tetapi baru dihitung selamat saat tiba di pos.
  Setelah diserahkan, posisi tampilan bekantan 1 adalah (630,473), bekantan 2
  (735,468), dan bekantan terakhir (640,546); ketiganya memakai ukuran 22 px.
  FINISH hanya menyelesaikan level ketika tiga api padam, tiga satwa di pos,
  dan evaluasi lulus.

Gerakan Level 3 memakai arah peta yang jelas: `atas(n)`, `bawah(n)`,
`kanan(n)`, dan `kiri(n)`. Perintah `mundur()` tidak didukung. Pada pemeriksaan
air, cabang air kurang memakai `kiri(1)` menuju jalan aman di sebelah api kedua.
`>=` dijelaskan sebagai "lebih besar atau sama dengan",
sehingga air yang tepat sama dengan kebutuhan tetap masuk ke blok `if`.

Checkpoint disimpan ketika submisi berganti. Reset memulihkan posisi, air,
api, dan satwa dari checkpoint submisi, termasuk satwa yang sudah diantar.
Akun menyimpan snapshot JSON melalui /progress/level3-checkpoint; tamu hanya
menyimpan state sesi. Penyelesaian challenge tetap memakai endpoint progres
lama. Nilai percobaan/hint ikut snapshot; HP habis mengulang Level 3 dari awal.

Pada Challenge 1–3, kesalahan kode tidak mengurangi HP dan tabrakan mengurangi
5 HP. Evaluasi mempertahankan seluruh skenario dan memakai penalti penuh 5/10.
Objek api serta bekantan tetap terlihat, tetapi marker merah hanya menunjukkan
tujuan submisi aktif.

  Aktivasi titik Level 3 mengikuti Level 2: hanya satu marker merah untuk submisi
  aktif yang tampil. Api dan bekantan lain tetap terlihat sebagai bagian dunia,
  tetapi belum dapat diproses. Marker biru pompa tetap tersedia ketika pengisian
  air dibutuhkan.

Story dan dialog Level 3 memakai komandan.webp di kanan dan mission-guide.webp
sebagai karakter pemain di kiri. Dialog menyebut variabel yang harus diperiksa
dan menjelaskan arti hasil True/False. Kisi-kisi tetap muncul di editor pada
lokasi latihan, tetapi tidak diulang di dialog. Shortcut editor Level 3 hanya
menyediakan empat arah gerak. Bantuan evaluasi tidak memuat solusi lengkap.

Setiap misi coding menyebut variabel yang dipakai sebelum pemain menulis kode:
`isi_air`, `kebutuhan_air`, `jalur_aman`, `api_padam`, dan `bekantan_terjebak`
sesuai konteks. Dialog menjelaskan apa yang disimpan variabel, arti True/False,
serta aksi pada blok if dan else tanpa memberikan jawaban evaluasi lengkap.
Story pembuka membangun keadaan darurat, jalur terputus, bekantan yang terpisah,
dan perintah operasi melalui PyroPad.

Pembaruan penanda: START Level 3 di (7,18), FINISH di (34,18), sesuai gambar pengguna. Penanda merah api yang belum padam tetap tampak; tujuan aktif lebih terang. Kamera semua level menyorot tujuan setelah challenge selesai, dan Level 3 setelah submisi selesai, lalu kembali mengikuti pemain setelah sekitar 1,4 detik. Label target hanya tampil selama sorotan kamera tersebut agar tidak menutupi jalan ketika pemain menjelajah. Potret dialog ditampilkan setengah badan.

Pemain dapat mengulang sorotan tersebut dengan tombol bidik **Lihat Tujuan**. Sorotan manual menunggu sekitar dua detik; kamera bergerak halus saat pergi dan kembali. Pada Level 2, tujuan yang ditampilkan adalah pompa selama air belum cukup untuk sisa semprotan, kemudian berpindah ke api aktif setelah tangki siap. Challenge 1 tetap menunjuk pompa sampai tangki berisi tepat enam unit sebelum semprotan pertama. Setelah penyemprotan dimulai, kamera menghitung kebutuhan yang masih tersisa. Setelah api evaluasi padam, sorotan berpindah ke FINISH.

Habitat terakhir: lahan cokelat di pulau kiri atas, titik coding (20,4), checkpoint (19,4).
