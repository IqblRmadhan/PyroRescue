# Phaser dan UI Sederhana

## Splash / halaman awal

- `welcome.blade.php` menampilkan logo dan karakter pemadam PyroRescue,
  pengenalan game, tautan profil pengembang Iqbal dan Indra, materi,
  serta ajakan memulai petualangan. Tombol Masuk menuju portal login.
- `splash.css` dan `home-refresh.css` membatasi gaya pada halaman awal agar
  tampilan game tidak berubah. `developer-refresh.css` menata halaman Pengembang.
- Halaman awal memakai gambar hutan utama di belakang konten dengan lapisan
  warna biru gelap. Area karakter memiliki lapisan hutan tersendiri di belakang
  pemadam. Kartu materi tidak menampilkan contoh kode kecil di bagian bawah.
- Halaman Pengembang menampilkan dua profil dengan foto, bidang kontribusi,
  dan ajakan bermain dalam tata letak yang mengikuti warna halaman awal.
- `resources/js/ui/PageLoader.js` menampilkan karakter pemadam berlari selama perpindahan
  halaman dari splash dan portal login/register. Aset animasi memakai frame
  berjalan milik game. Pindah mode login/register tetap memakai animasi geser
  di halaman yang sama.
- Portal login/register mempertahankan palet dan animasi gesernya. Tombol
  Lihat/Sembunyikan membantu pemeriksaan kata sandi tanpa mengubah data formulir.
- Logo pada tab browser dipasang melalui partial `partials.favicon` pada splash,
  portal, menu utama, dan halaman game.
- Animasi karakter dan latar mengikuti preferensi `prefers-reduced-motion`.

## Menu, progres, dan pencapaian

- Navbar menu mengarah ke Petualangan, Profil pemain, dan Sertifikat. Tautan profil pemain membuka
  progres, pencapaian, identitas akun, serta pengaturan audio dan tampilan.
  Carousel tetap memakai ketiga gambar pulau semula dan tombol panahnya;
  navigasi angka di bawah carousel dihapus.
- Akun baru memulai dari Level 1. Level berikutnya terbuka setelah seluruh
  seluruh tahap wajib level sebelumnya selesai, tanpa syarat nilai minimum.
  Tamu tidak memiliki kunci prasyarat.
- `PlayerProgress` menghitung status level, bintang, dan sembilan pencapaian dari
  `user_level_progress`. Kolom `completed_challenges` menyimpan checkpoint
  terakhir; `score` menyimpan nilai terbaik dan `stars` menyimpan rating 0–3
  untuk kualitas badge, bukan syarat kelulusan.
- `POST /progress/challenge` menerima nomor level dan challenge, memakai identitas
  akun dari sesi, menolak lompatan urutan, dan tidak menulis data tamu. Penyimpanan
  berulang tidak menurunkan progres atau menggandakan bintang.
- `ProgressSync.js` mengantrekan penyimpanan setelah misi berhasil. Gagal menyimpan
  ditampilkan pada layar hasil beserta tombol coba lagi; tautan level berikutnya
  menunggu keberhasilan penyimpanan. Saat game dibuka kembali, checkpoint
  challenge dimuat dari server. Level yang sudah selesai dapat dimainkan ulang.
- Sembilan pencapaian memakai nama dan ikon konsep Python: variabel, operator
  gabungan, pemanggilan fungsi, perulangan, dan percabangan. Syarat perolehannya
  tetap mengikuti penyelesaian challenge dan level terkait.
- Pemain yang masuk dapat memilih satu dari delapan avatar karakter PyroRescue.
  Avatar tersimpan di akun dan tampil pada profil serta menu. Tiga avatar baru
  menggunakan aset WebP ringan; pemain tidak mengunggah foto.
- Halaman mandiri `/sertifikat` menampilkan koleksi dan status sertifikat setiap
  level. Setelah menyelesaikan sebuah level, pemain dapat membeli sertifikat
  level tersebut melalui Midtrans Sandbox,
  mengisi ulang nama yang akan tercetak, lalu mengunduh PDF setelah pembayaran
  terkonfirmasi. QR pada PDF membuka halaman verifikasi publik.
- Layar hasil menampilkan tombol sertifikat setelah level selesai. Tombol pemain
  menunggu progres tersimpan, sedangkan akun debug admin dapat langsung menguji
  sertifikat seluruh level. Sertifikat admin selalu diberi label mode pengujian
  dan tidak membuat data progres penelitian.

## Implementasi ruang belajar Level 1

Halaman game memakai peta di kiri serta daftar Misi, PyroPad, dan tombol aksi
di kanan. Tombol Baca Materi di bawah Run Code membuka popup materi dan kamus
perintah. Pada layar kecil, map dan PyroPad disusun vertikal.
Pemandu tampil sebagai dialog di bagian bawah layar, dengan karakter besar di
kiri dan balon teks di kanan. Latar game sedikit diredupkan selama dialog terbuka.

- Workspace Level 1–3 memakai tampilan pusat kendali biru-hutan dengan kartu
  misi terang, tombol Run hijau, tombol materi kuning, serta panel dan kontrol
  transparan agar peta, misi, editor, dan aksi utama lebih mudah dibedakan.
- Cerita pembuka menyediakan tombol Lewati Cerita, sedangkan tur Cara Bermain
  menyediakan tombol Lewati. Keduanya juga tersedia untuk admin agar pengujian
  dapat dipercepat tanpa melewati konten secara otomatis. Layar teks PyroPad
  diberi jarak atas lebih besar agar bingkai perangkat terlihat lebih seimbang.
- Footer debug admin menyediakan tombol Nonaktifkan Cerita. Pilihan disimpan di
  browser sehingga cerita tetap tidak muncul setelah refresh dan saat admin
  membuka level lain. Tombol berubah menjadi Aktifkan Cerita untuk memulihkannya.

- `LearningPanel.js` membaca materi dari `Level*Challenges.js` untuk ketiga level. Baca Materi memakai contoh Python umum yang berbeda dari jawaban misi. Level 1 memperkenalkan integer, string, float, Boolean, assignment, dan operator sebelum Level 2 menjelaskan `for/range()` dan Level 3 menjelaskan percabangan.
- Setelah Run gerakan selesai tepat di penanda challenge Level 1, kode gerakan
  diganti satu kali dengan `isi_air = ...`, `isi_air += ...`, atau tiga baris `air_pos = ...`, `air_pos += ...`, dan `isi_air = ...` sesuai challenge.
  Melewati penanda biru atau merah tidak mengganti kode. Isian juga tidak menimpa
  kode baru yang sedang diketik pemain selama gerakan berjalan.
- Kamus gerakan tersedia di popup Baca Materi. Klik tombol arah untuk mengganti
  penjelasan, termasuk dengan Enter atau Spasi lewat keyboard. Saran kode editor tetap mengikuti challenge aktif.
- `atas()`, `bawah()`, `kanan()`, dan `kiri()` merupakan perintah yang disediakan
  game. Materi membedakannya dari assignment Python.
- Di Pos 2, pemain menginisialisasi `air_pos = 0`, menjalankan `air_pos += isi_air`,
  lalu mengosongkan tangki secara eksplisit dengan `isi_air = 0` dalam satu Run.
  `+=` membaca nilai lama; tanpa inisialisasi `air_pos`, validator menolaknya.
  Bentuk penyalinan lama masih diterima validator, tetapi tidak ditampilkan dalam kisi-kisi.
- Tombol Lihat Tujuan, Setelan, dan Hint berada di kanan atas peta. Setelan membuka panel
  Musik, SFX, Ulangi Challenge, dan Keluar ke Menu; Hint tetap terpisah.
  Tombol Hapus di samping Run Code mengosongkan editor tanpa mengulang misi.
- `MissionGuide.js` menentukan arahan menurut posisi dan keadaan misi terkini:
  menuju pompa, mengisi air, menuju Pos 1, menuju Pos 2, lalu FINISH.
- Dialog pengerjaan Level 1 memakai konteks singkat dan bagian **Misi** yang
  terpisah. Level 1 tidak memiliki evaluasi; FINISH hanya tersedia setelah
  seluruh challenge selesai.
- Setelah Run, pemandu menjelaskan aksi yang benar-benar selesai. Scene melaporkan
  tiap aksi berhasil melalui callback `onCommandComplete`; aksi yang gagal atau
  belum dijalankan tidak disebut berhasil. Teks kode disalin sebelum Run sehingga
  pergantian isian editor di penanda tidak mengubah penjelasan.
- Tombol Lanjut/Mengerti membaca penjelasan berurutan, kemudian menampilkan
  instruksi berikutnya. Perpindahan challenge dan layar hasil menunggu penjelasan
  terakhir dibaca. Run, Ulangi, dan Hapus dikunci selama rangkaian feedback.
- Dialog menggunakan elemen HTML `dialog` di luar layout game agar tetap di
  bawah viewport dan tidak ikut zoom workspace. Fokus keyboard berada di dalam
  dialog; setelah instruksi ditutup, fokus kembali ke editor dan game aktif lagi.
- Pada layar laptop/desktop mulai lebar 901 piksel, workspace memakai tepat
  `100dvh` tanpa scroll halaman. Header, map, PyroPad, dan footer Level 1 dibagi
  dalam grid adaptif; map serta panel mengisi sisa tinggi viewport. Mode mobile
  tetap memakai layout vertikal yang dapat di-scroll.
- Panel masuk dengan animasi naik, karakter bergerak pelan, dan pergantian pesan
  memakai transisi geser/fade. Klik berulang dikunci selama transisi. Preferensi
  `prefers-reduced-motion` mematikan animasi. Escape melakukan aksi yang sama
  dengan tombol Lanjut/Mengerti tanpa melewati antrean penjelasan.
- Setelah story selesai atau dilewati, loader kedua tidak ditampilkan. Adegan
  terakhir tetap terlihat sampai Phaser siap, lalu halaman game masuk dengan
  fade-in selama 1,6 detik. Preferensi reduced motion menampilkan game tanpa
  animasi tersebut. Gambar story Level 2 memakai WebP agar tahap pemuatan awal
  lebih ringan tanpa mengubah ukuran tampilannya.
- Potret pemandu memakai `assets/characters/mission-guide.webp`, dengan gambar
  asli tetap utuh dan ditampilkan sebagai potret melalui CSS.
- Isi dialog arahan disusun sebagai kartu situasi, chip istilah Python, kartu
  **Analogi Lapangan**, dan panel kisi-kisi PyroPad. Level 1 sampai Level 3
  memakai struktur visual yang sama. Evaluasi tetap menampilkan analogi sasaran
  operasi, tetapi tidak menampilkan kisi-kisi atau jawaban kode.
- Setelah sebuah challenge selesai, dialog menghubungkan materi lama dengan
  materi berikutnya melalui tiga kotak: **Baru dilakukan**, **Masalah**, dan
  **Solusi berikutnya**. Peralihan ini dibaca sebelum challenge berikutnya
  diaktifkan agar konsep baru terasa sebagai jawaban atas keterbatasan cara lama.
- Pada layar sentuh, cubit dua jari untuk zoom dan geser untuk menggeser kamera;
  di desktop, Ctrl + scroll atau cubit touchpad juga mengatur zoom, sedangkan
  klik dan seret menggeser kamera. Tidak ada tombol zoom di atas peta.
  Layar kecil memulai dengan zoom lebih lebar. Batas zoom keluar menyesuaikan
  viewport tanpa memaksa tampilan terlalu dekat, sedangkan zoom masuk maksimal
  2,5 kali.
- Navigasi manual menghentikan kamera mengikuti pemain. Run atau Reset
  mengaktifkan kembali kamera mengikuti pemain, dengan zoom pilihan pengguna.
- Awan bergerak di atas map dengan bayangan yang tampak di tanah. Awan digambar
  di belakang karakter serta penanda misi agar tidak menutupinya.
- Level 1–3 memakai `MapGrid.js` untuk membentuk petak jalan dan mengubah
  koordinat grid/dunia. Layer gambar peta yang memiliki pola Phaser sama dibuat
  melalui `MapImageLayer.js`, lalu setiap level tetap menentukan tekstur dan depth-nya.
- `GameSceneBase.js` menangani registrasi frame, animasi pemadam, gerakan satu
  petak, posisi dan bayangan pemain, teleport debug, serta konfigurasi kamera
  yang sama untuk ketiga level. `MapCameraControls.js` menjadi sumber nilai zoom
  dan follow kamera. Scene level hanya menyimpan aturan misi yang berbeda.
- Kabut jalur dan asap observasi Level 3 memakai pembuat sprite bergerak bersama
  di `DriftingEffect.js`; masing-masing efek tetap memiliki layout dan teksturnya sendiri.
- Map Level 1 memakai `level1-map.webp` berukuran 1600 × 1200 di browser.
  Grid mengikuti jalan baru; FINISH berada 15 petak ke kanan dari Pos 2.
- Pompa Level 1 berada di `(7,24)`, menghadap kanan di samping penanda biru `(6,24)`.
  NPC Pos 1 berada di `(17,19)` dengan penanda merah `(17,20)`. NPC Pos 2
  berada di `(25,10)` dengan offset visual 20 piksel ke bawah. Label Pos 2
  berada di atas tenda pada `x = 920`.
- Petak FINISH Level 1 memakai ubin kecil bermotif kotak-kotak di jalan tanpa
  label dan marker merah. Pemain menginjak ubin setelah menyerahkan air untuk
  membuka hasil nilai, badge, dan tautan Level 2 setelah seluruh misi selesai.
- Label pompa, pos, dan kebakaran memakai bentuk papan, panah,
  tipografi, dan aturan zoom yang sama. Warna dibedakan berdasarkan fungsi.
  Label tersembunyi saat pemain menjelajah agar tidak menutupi jalan. Hanya
  label target yang tampil selama kamera menyorot tujuan, lalu menghilang
  ketika kamera kembali mengikuti pemain setelah sekitar 1,4 detik.
  Titik biru di pompa tetap terlihat untuk isi ulang. Hanya titik merah challenge
  aktif yang terlihat; titik selesai dan tujuan berikutnya disembunyikan.

## Implementasi Level 2

- `/game/2` memakai layout PyroPad yang sama, dengan materi `semprot()` dan
  `for/range`. Level tersedia dari menu utama dan hasil Level 1.
- `game/levels/level2/Level2Map.js` mengikuti jalan pada `level2-map.webp` berukuran 1600 × 1200.
  Tiga titik latihan berada di tengah, kanan atas, dan kanan bawah. Titik
  evaluasi berada dekat FINISH di bagian bawah peta.
- `level2-maps.webp` menjadi foreground transparan pada depth 6. Layer ini
  selalu berada di atas sprite api dan frame padam, tetapi tetap di bawah
  marker, pompa, karakter, dan label. Level 3 tidak memakai foreground Level 2;
  Level 3 memuat foreground miliknya sendiri dari `level3-maps.webp`.
- Pompa Phaser ditempatkan di dekat jalan setelah jembatan tanpa bidang rumput
  atau lapisan latar tambahan. Sprite pompa Level 1 digunakan ulang;
  pompa berada di `(740,240)`, menghadap kanan, dengan penanda biru `(17,5)`.
  Pemain diminta mengisi enam unit air di penanda tersebut. Editor tidak
  diisi otomatis di pompa agar pemain mengetik kodenya sendiri.
  Semprotan pertama C1 ditolak sampai tangki berisi tepat enam unit.
  HUD menampilkan sisa isi tangki, dan setiap `semprot()` memakai satu unit.
- `game/levels/level2/Level2Assets.js` membaca setiap sprite api sebagai lima frame 200 × 200:
  empat frame animasi api dan satu frame padam. PNG asli tidak diubah.
- `game/levels/level2/Level2Challenges.js` menyimpan jumlah semprotan, sprite, materi, dan hint.
  Sprite C1 untuk area tengah (2 semprotan), C2 kanan atas (4 semprotan),
  dan C3 kanan bawah (3 semprotan). Evaluasi memakai `LEVEL2-EVAL.webp`
  (5 semprotan).
- Visual api C2 berada di `(1445,240)`. Label **CHALLENGE 2** muncul di bawah
  objek dengan panah mengarah ke atas dan tetap terpusat pada `x = 1445`,
  sedangkan penanda interaksinya tetap pada jalan `(34,4)`.
- Visual api C3 berada di `(1470,780)` dengan penanda interaksi tetap pada
  jalan `(38,17)`.
- Marker evaluasi berada pada petak jalan `(24,27)`, dua petak di atas FINISH.
  Label **EVALUASI AKHIR** berada pada posisi `(1100,1080)`.
- Pompa yang diperlukan misi aktif memiliki titik biru, sedangkan api memiliki titik merah pada
  petak interaksinya. FINISH Level 2 memakai ubin kotak-kotak yang sama dengan
  Level 1 tanpa label dan marker merah.
  Titik merah yang selesai menghilang. Titik biru hanya tampil ketika pemain
  perlu mengisi air, sedangkan titik merah api baru tampil setelah persediaan
  air untuk challenge aktif siap.
  Saat kamera menyorot api, label status memakai nama lengkap **CHALLENGE 1**,
  **CHALLENGE 2**, **CHALLENGE 3**, atau **EVALUASI AKHIR**, lalu menampilkan
  kebutuhan, sisa semprotan, atau status padam. Di luar transisi kamera label
  disembunyikan agar jalan dan objek peta tetap terlihat.
  Marker merah Level 2 hanya menampilkan challenge aktif; marker challenge
  berikutnya baru muncul setelah challenge sebelumnya selesai.
- `game/scenes/Level2Scene.js` menjalankan gerakan dan semprotan secara berurutan. Enam unit
  awal habis setelah C1 dan C2. Pompa kedua berada di rumput sebelah kiri jalan
  bawah dengan kapasitas 6 unit; pemain mengisi ulang 3 unit untuk C3 dan 5 unit
  untuk evaluasi. Ubin FINISH menyelesaikan
  level setelah api evaluasi padam. Selama evaluasi, Hint, materi, dan kamus
  disembunyikan, tetapi tombol Cek Misi tetap dapat dibuka dari mana saja.
  PyroPad tidak diisi jawaban otomatis. Rekomendasi Ctrl+Space tetap tersedia hanya untuk urutan
  gerak `atas`, `bawah`, `kanan`, dan `kiri`. Checklist tetap menyebut bahwa
  jumlah perulangan harus memakai variabel, tanpa menampilkan jawaban lengkap.
- HUD Level 2 dan Level 3 menampilkan kebutuhan semprotan sebagai deretan ikon
  api dari `assets/ui/fire.webp`, tanpa tulisan tambahan pada layar. Setiap
  semprotan berhasil meredupkan satu ikon dari kiri ke kanan. Ketika seluruh
  ikon padam, tanda centang muncul. Indikator tetap tersedia pada evaluasi;
  `aria-label` menyimpan informasi tekstual untuk pembaca layar.
- Pemandu Level 2 memakai dialog sesedikit mungkin. Challenge 1 dimulai dengan
  arahan langsung ke pompa; setelah tangki berisi enam unit, pemain langsung
  diarahkan ke api. Materi baru tampil ketika pemain menginjak penanda merah.
  Challenge 1 menjelaskan aksi `semprot()`, Challenge 2 membedah
  `for i in range(4):`, tanda `:`, dan indentasi dengan Tab, sedangkan
  Challenge 3 menjelaskan variabel `jumlah_semprot` di dalam `range()`.
- Penyelesaian C1-C3 hanya menampilkan satu feedback hasil kode yang sekaligus
  mengarahkan pemain ke titik berikutnya. Dialog “Misi berhasil” dan kotak
  “Coba di PyroPad” tidak ditampilkan pada Level 2. Editor dibiarkan kosong
  di pompa, sedangkan kisi-kisi pemadaman baru masuk saat pemain tiba di api.
  Pada evaluasi, dialog hanya memberi
  tujuan umum; materi, contoh jawaban, dan feedback sukses terpisah tidak tampil.
- Assignment `isi_air` pada pompa mengganti isi tangki dan boleh berada di
  bawah kapasitas. Nilai yang melebihi kapasitas ditolak. Animasi pompa
  diputar satu siklus untuk setiap unit air yang diambil.
- Validator mendukung satu tingkat loop dengan tepat satu baris `semprot()` di
  dalam bloknya, dengan maksimal 120 aksi per Run. Nilai `range()` menentukan
  jumlah aksi. `for` tanpa tanda `:`, `range(0)`, dan blok dengan beberapa baris
  `semprot()` menghasilkan feedback khusus. Python pemain tidak dieksekusi oleh
  server atau shell.
- Kamera Level 2 memakai target air misi: C1 tetap menyorot pompa sebelum enam
  unit tersedia untuk semprotan pertama. Sesudah penyemprotan dimulai, kamera
  membandingkan isi tangki dengan sisa semprotan; jika masih cukup, tujuan tetap
  api. Setelah api evaluasi padam tombol **Lihat Tujuan** menyorot FINISH.
- Pada seluruh Challenge dan evaluasi Level 2, kesalahan kode tidak mengurangi
  HP dan tabrakan selalu mengurangi 5 HP.
- Akun menyimpan checkpoint tiap challenge dan memuatnya kembali saat level dibuka.
  Posisi langkah di dalam challenge tidak disimpan. Tamu mengulang dari awal
  ketika halaman dimuat ulang, tanpa penulisan progres ke database.

## Implementasi Level 3

- Alur aktif mengikuti docs/PyroRescue_Alur_Gameplay_Level_3_Lengkap.md.
- Level3Challenges menyediakan enam submisi per challenge dan empat tahap
  evaluasi. Level3Mission menyimpan state checkpoint yang dapat diuji tanpa Phaser.
- Level3Scene memakai rendering dan animasi Level2Scene, dengan tiga api,
  tiga bekantan, penanda tujuan aktif, pos evakuasi, dan gerbang FINISH.
  Map, bayangan, dan foreground Level 3 memakai tiga WebP 1600 × 1200;
  foreground berada di atas api tetapi tetap di bawah marker dan pemain.
- Level3Validator membaca subset Python menjadi AST terbatas, tanpa eval,
  shell, maupun eksekusi Python server. Maksimal 120 aksi dan delapan tingkat blok.
  `range(0)` ditolak dan blok `for` pemadaman wajib berisi tepat satu `semprot()`.
- Kondisi dunia diperbarui sesudah animasi aksi, sehingga if setelah for
  membaca api_padam terbaru. Baris cabang aktif ditandai pada PyroPad.
- Komandan tampil di kanan memakai komandan.webp; karakter pemain di kiri
  memakai mission-guide.webp. Story Level 3 mempunyai briefing dan tutorial sendiri.
- Dialog pada titik keputusan memakai konteks singkat dan bagian **Misi**.
  Evaluasi tetap menguji seluruh kondisi tanpa kisi-kisi jawaban.
- Dialog percabangan menjelaskan akibat terlebih dahulu dengan pola **jika benar,
  kode di dalam if dijalankan** dan **jika salah, kode di dalam else dijalankan**.
  Istilah Python `True` dan `False` tetap ditampilkan dalam tanda kurung.
- Teks dialog, tutorial, feedback, dan bantuan pemain pada Level 1–3 tidak memakai
  tanda titik koma. Kalimat dipisahkan dengan titik atau koma agar lebih mudah dibaca.
- Checklist submisi ditampilkan satu kolom sesuai urutan pengerjaan.
- Checklist target pada seluruh level ditampilkan satu kolom dari atas ke bawah
  agar urutan misi berikutnya terbaca berurutan, bukan menyamping ke kanan.
- HUD selalu menampilkan HP dan jumlah air. Status satwa hanya muncul ketika
  dipakai oleh submisi aktif; kondisi dunia dan api tetap diproses tanpa panel tambahan.
- Level 3 memakai satu pompa di persimpangan tengah. Pompa dekat pos evakuasi
  beserta label dan penandanya tidak dirender. Pompa berada di (22,18) dengan
  penanda biru; pemeriksaan persimpangan tetap memakai penanda merah di (24,18).
- Shortcut pengujian `Ctrl + klik` hanya tersedia untuk akun admin debug pada Level 1, 2, dan 3. Shortcut
  memindahkan pemain ke petak jalan serta menolak petak yang tidak dapat diinjak.
  Teleport ke petak biasa tidak membuka dialog perjalanan. Jika pemain mendarat
  tepat pada titik interaksi aktif, game tetap memberikan respons titik tersebut;
  Pos 1 Level 1 hanya menyelesaikan Challenge 2 setelah kode pertambahan yang benar dijalankan.
- Akun admin debug menampilkan **Sebelumnya**, **Berikutnya**, **Lewati Challenge**,
  dan **Jawab** pada setiap level, terlepas dari `APP_DEBUG`. Tombol Jawab mengisi
  PyroPad dengan jawaban contoh untuk tahap kode aktif; admin tetap menekan Run Code.
  Navigasi debug menerapkan atau memulihkan hasil dunia seperti air, api, dan
  bekantan agar alur berikutnya tetap konsisten. Progres admin debug hanya berlaku
  pada sesi halaman dan tidak disimpan ke akun. Akun lain tidak mendapat kontrol
  maupun shortcut teleport meskipun `APP_DEBUG=true`.
- Kabut bawah menutup jembatan dari persimpangan selama Challenge 1 dan 2.
  Setelah bekantan kedua diantar, kamera menyorot kabut bawah sampai kabut itu
  menghilang. Kamera kemudian menyorot persimpangan saat dua kelompok kabut
  muncul di jalur utara dan timur dari persimpangan berbentuk tanda tambah
  di (24,12) selama Challenge 3 dan evaluasi. Titik merah di pusat persimpangan
  dan dua petak ke kirinya tidak menjadi collision kabut.
  Keputusan `jalur_kiri_aman` langsung melanjutkan misi habitat tanpa marker perantara.
  Kabut baru hilang setelah bekantan ketiga diantar ke Pos Evakuasi. Gerakan
  yang mengenai kabut tertahan dan menerima penalti tabrakan sesuai fase. Kabut memakai
  delapan gumpalan pixel-art yang rendah dan memanjang dalam lapisan belakang,
  depan, serta sulur tipis. Siluetnya terinspirasi atmosfer Level 1, tetapi
  memakai warna asap biru-abu, celah pixel, dan gerakan Sine lambat agar tetap
  terbaca sebagai penghalang jalan, bukan awan langit.
- Endpoint checkpoint menyimpan snapshot submisi untuk akun; tamu tidak menulis
  database. Migration 2026_10_18_000001 menambahkan kolom level3_checkpoint.
- Uji browser lengkap: node tests/browser/level3-gameplay.mjs dengan server
  pada GAME_URL dan modul Playwright pada PLAYWRIGHT_MODULE.

## Umpan balik tabrakan dan bar HP

- HUD memakai bar HP 0–100 sebagai tampilan nilai permainan. Kode atau aksi salah
  tidak mengurangi HP pada seluruh level; tabrakan selalu mengurangi 5 HP satu kali
  dan menghentikan Run.
- Saat tabrakan, karakter memerah selama 360 ms, kamera bergetar ringan selama
  220 ms, dan tepi peta memerah singkat. Dialog pemandu tidak dibuka.
  Preferensi reduced motion mematikan getaran dan mengurangi efek merah.
- Kesalahan kode dan aksi selain tabrakan ditampilkan sebagai pesan kecil di
  bawah editor, tanpa dialog dan tanpa mengulang nilai dalam pesan.
- HP nol mengulang level aktif dari Challenge 1 dengan HP penuh. Ulangi challenge
  tidak memulihkan HP. Pencapaian terbaik akun tetap tersimpan.
- FINISH yang dicapai sebelum seluruh misi selesai menampilkan pengingat tanpa
  mengakhiri permainan. Kelulusan tidak bergantung pada persentase.
- HUD bintang dihapus. Setiap level selesai memberikan badge yang masuk dari
  kanan layar; kualitasnya Tuntas (<70), Perunggu (70–84), Perak (85–99),
  atau Emas (100). Badge Level 3 adalah Arsitek Logika Python. Tamu melihat badge
  sesi ini tanpa menulis progres ke database.
- Layar kemenangan tetap menampilkan tiga slot bintang: 100% mendapat 3,
  85–99% mendapat 2, 70–84% mendapat 1, dan di bawah 70% mendapat 0.
  Badge menggunakan lambang SVG yang sama pada hasil, notifikasi kanan,
  dan koleksi menu; warna bingkai mengikuti peringkat. Ringkasan belajar
  dapat dibuka lewat "Bekal yang kamu kuasai".

## Tutorial Level 1

Tombol terakhir cerita memakai teks **Tiba di Lokasi**. Setelah peta siap, awal
Challenge 1 menampilkan tiga langkah persiapan yang menyatu dengan misi:
menemukan pompa, memahami sequence gerakan, lalu menjalankan kerangka
`atas(...)` dan `kanan(...)` di PyroPad. Setelah pemain menutup
langkah terakhir, fokus langsung berpindah ke PyroPad tanpa dialog tambahan.

Tur lengkap **Cara Bermain** tetap dapat dibuka dari bawah halaman. Tur ini
menjelaskan status air dan HP, tombol aksi, panel Setelan, Ulangi, Hint,
Baca Materi, penanda biru di pompa, penanda merah di Pos 1, dan FINISH.
Penanda biru adalah petak
mengambil air; penanda merah adalah petak menjalankan kode untuk challenge.
Tur tidak memberi jawaban kode. Pemain bisa maju, kembali, atau melewatinya.
Tombol **Cara Bermain** di footer game membuka tur lagi selama game aktif.
Ketika tur ditutup, kamera kembali mengikuti pemadam dan pemandu misi memberi
arahan sesuai posisi pemain. Tur tidak mengubah challenge atau progres akun.

## Audio game

- Musik dan efek baru dapat dibuat melalui ElevenLabs memakai perintah
  `php artisan audio:generate-elevenlabs`. API key hanya dibaca server dari
  `ELEVENLABS_API_KEY` di `.env`. Petunjuk ada di `docs/11_ELEVENLABS_AUDIO.md`.
- Hasil generasi disimpan sebagai WAV mono 22,05 kHz langsung di
  `public/assets/audio`. Setiap nama hanya memiliki satu file aktif; subfolder
  ElevenLabs dan salinan audio lama tidak digunakan lagi.
- `GameAudio.js` memuat musik latar, ambience api berbasis jarak, dan efek
  suara dari `public/assets/audio` melalui Web Audio API. `fire.wav`
  merupakan hasil konversi `fire.mp3`.
- Menu dan game menyediakan tiga pilihan musik: Jelajah Rimba
  (`menu-action-loop.wav`), Siaga Bara (`music-loop.wav`), dan Lari di Kanopi
  (`forest-action-loop.wav`, aransemen sintetis orisinal). Tombol Musik membuka
  pemilih lagu dan kontrol hidup/mati. Pilihan serta status musik tersimpan di
  browser dan berlaku saat berpindah halaman. Bila autoplay diblokir browser,
  musik mulai setelah interaksi pemain.
- Pada Level 2, `fire.wav` berulang hanya ketika pemain berada dalam area
  5 × 5 petak yang berpusat pada penanda interaksi api yang belum padam.
  Suara berhenti ketika pemain keluar dari area atau api tersebut padam.
- Audio baru aktif setelah klik atau tombol keyboard pertama agar mematuhi
  kebijakan autoplay browser.
- Cue tersedia untuk cerita pembuka, tombol UI, gerakan, jalan buntu, damage, pompa,
  pengisian air, semprotan, api padam, kesalahan kode, target, challenge,
  dan penyelesaian level.
- Cerita pembuka memakai musik latar game setelah interaksi pertama yang
  diizinkan browser. Efek `typing.wav` berbunyi tiap dua karakter non-spasi
  selama animasi teks. Musik dan SFX aktif secara default jika pemain belum
  menyimpan preferensi; masing-masing tetap mengikuti tombol mute miliknya.
- Tombol **Musik** dan **SFX** tersedia terpisah di dalam game bersama Hint dan
  Ulangi. SFX mencakup langkah, karakter, pompa, semprotan, api, dan UI.
  Pilihan disimpan dengan kunci `pyrorescue.musicMuted` dan
  `pyrorescue.effectsMuted`. Pilihan mute lama dibaca saat pertama kali
  membuka versi baru agar pengaturan pemain sebelumnya tetap berlaku.
- Scene hanya mengirim nama cue melalui callback `onAudio`; pembuatan dan
  pengaturan suara tetap menjadi tanggung jawab `GameAudio.js`.
- Awan langit bergerak dan bayangannya memakai `MovingClouds.js` pada ketiga
  level. Kabut rute Level 3 tetap merupakan objek misi terpisah.

Contoh prototype awal di bawah tetap menjadi referensi dasar integrasi Phaser.

## Instalasi Phaser

```bash
npm install phaser
```

## `resources/js/game/main.js`

```js
import Phaser from 'phaser';
import Level1Scene from './scenes/Level1Scene';

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 500,
    parent: 'game-container',

    physics: {
        default: 'arcade'
    },

    scene: [
        Level1Scene
    ]
};

window.pyroGame = new Phaser.Game(config);
```

## `Level1Scene.js`

```js
import Phaser from 'phaser';

export default class Level1Scene extends Phaser.Scene {
    constructor() {
        super('Level1Scene');
    }

    preload() {
        this.load.image(
            'player',
            '/assets/characters/firefighter.webp'
        );

        this.load.image(
            'fire',
            '/assets/effects/fire.webp'
        );
    }

    create() {
        this.player = this.add.image(200, 300, 'player');
        this.fire = this.add.image(550, 300, 'fire');

        this.water = 0;

        this.waterText = this.add.text(
            20,
            20,
            'Air: 0',
            {
                fontSize: '22px',
                color: '#ffffff'
            }
        );
    }

    setWater(amount) {
        this.water = amount;
        this.waterText.setText(`Air: ${amount}`);
    }

    spray(amount) {
        this.setWater(amount);

        if (amount >= 2) {
            this.fire.setVisible(false);
        }
    }
}
```

Untuk prototype, logika di atas sudah cukup.

Belum perlu:

- tilemap kompleks;
- particle;
- kamera;
- AI;
- banyak animasi.

Pastikan dulu hubungan ini berjalan:

```text
kode → validator → fungsi Phaser → perubahan visual
```

---

# Layout UI

```text
┌──────────────────────────┬─────────────────────────┐
│                          │ Misi                    │
│                          │                         │
│       AREA GAME          │ Editor Kode            │
│       PHASER             │                         │
│                          │ [Run] [Hint] [Reset]    │
│                          │                         │
│                          │ Feedback                │
└──────────────────────────┴─────────────────────────┘
```

## Blade sederhana

```html
<div class="game-layout">
    <div id="game-container"></div>

    <aside class="game-panel">
        <h2 id="mission-title">Misi</h2>

        <p id="mission-text">
            Siapkan air untuk memadamkan api.
        </p>

        <textarea id="code-editor"></textarea>

        <div class="buttons">
            <button id="run-code">Run Code</button>
            <button id="hint">Hint</button>
            <button id="reset">Reset</button>
        </div>

        <div id="feedback"></div>
    </aside>
</div>
```

## CSS sederhana

```css
body {
    margin: 0;
    font-family: Arial, sans-serif;
    background: #f4f4f4;
}

.game-layout {
    display: grid;
    grid-template-columns: 2fr 1fr;
    min-height: 100vh;
}

#game-container {
    background: #222;
    display: flex;
    justify-content: center;
    align-items: center;
}

.game-panel {
    padding: 24px;
    background: white;
    border-left: 1px solid #ddd;
}

#code-editor {
    width: 100%;
    min-height: 220px;
    box-sizing: border-box;
    padding: 12px;
    font-family: monospace;
    font-size: 16px;
}

.buttons {
    display: flex;
    gap: 8px;
    margin-top: 12px;
}

button {
    padding: 10px 16px;
    cursor: pointer;
}

#feedback {
    margin-top: 16px;
    padding: 12px;
    background: #f1f1f1;
}
```

## Halaman MVP

```text
/login
/register
/levels
/game/1
/game/2
/game/3
/progress
```

Jangan buat admin panel, leaderboard, atau shop pada tahap ini.

Pembaruan penanda: START Level 3 di (7,18), FINISH di (34,18), sesuai gambar pengguna. Penanda merah api yang belum padam tetap tampak; tujuan aktif lebih terang. Kamera semua level menyorot tujuan setelah challenge selesai, dan Level 3 setelah submisi selesai, lalu kembali mengikuti pemain setelah sekitar 1,4 detik. Potret dialog ditampilkan setengah badan.

Tombol bidik **Lihat Tujuan** tersedia di kanan atas peta. Tombol memilih tujuan aktif, termasuk pompa Level 2 ketika air belum cukup, menggeser kamera secara halus ke tujuan, menampilkan label selama sorotan, menunggu sekitar dua detik, lalu kembali secara halus ke pemain. Sorotan otomatis menunggu sekitar 1,4 detik. Kontrol aksi dan gesture peta dikunci selama sorotan agar transisi tidak terputus.

Pada Level 3, tombol **Lihat Tujuan** tetap tersedia dengan perilaku kamera yang
sama seperti Level 2. Tombol **Cek Misi** dipisahkan dari kontrol kamera dan selalu
terlihat. Sebelum pemain berdiri di titik interaksi aktif, tombol tampil redup dan
ketika ditekan mengarahkan pemain menuju titik misi terlebih dahulu.
Setelah story Level 3 selesai, kamera lebih dahulu menyorot Pos Evakuasi sebagai
tujuan pembuka, lalu kembali mengikuti pemain sebelum dialog arahan pertama tampil.
Jika pemain melanjutkan checkpoint, sorotan memakai target submisi yang sedang aktif.
Ketika pemain pertama kali mencapai penanda merah Pos Evakuasi, dialog menjelaskan
bahwa pos tersebut adalah tempat aman untuk mengantar bekantan yang berhasil
diselamatkan, kemudian mengarahkan pemain menuju pompa.

Level 2 juga menyediakan tombol **Cek Misi** dengan aturan yang sama. Di pompa,
api aktif, atau FINISH evaluasi, tombol membuka kembali arahan misi tanpa
menggerakkan kamera.

Ketika menara pengamatan Challenge 2 dicapai, kamera menyorot kebakaran kedua.
Asap pengamatan memudar setelah kamera tiba, label api tampil selama sorotan,
kemudian kamera kembali mengikuti pemain. Asap ini bersifat visual dan tidak
menjadi collision. Label lokasi Level 3 mengikuti pola Level 2: hanya terlihat
saat kamera menyorot target agar tidak menutupi jalur permainan.

Kisi-kisi PyroPad: ChallengeStarterCode.js menyediakan kerangka dengan ... untuk challenge latihan Level 1–3. Kerangka muncul sekali per titik pengerjaan/submisi sesudah Run selesai; kode yang sedang diedit tidak ditimpa. Reset mengaktifkan kerangka kembali. Seluruh evaluasi tidak mendapat kerangka kode.

Penyempurnaan arahan: checklist submisi diberi nomor, papan MISI dihapus (marker merah tetap ada), grid Level 3 memakai garis 1,5 px beropasitas 0,48. Arahan perjalanan hanya menjelaskan lokasi dan tujuan; instruksi serta kerangka kode muncul setelah tiba pada penanda pengerjaan. Potongan kode dialog memakai blok pre/code dengan textContent. Pengisian pompa hanya menganimasikan tambahan air, bukan seluruh isi akhir. Habitat terakhir berada di lahan cokelat pulau kiri atas: penanda (20,4), checkpoint (19,4).

Level 1 terbaru: target pompa adalah tepat 3 unit, tetapi assignment 0–5 tetap dijalankan agar pemain dapat mencoba nilai berbeda; hanya nilai 3 yang menyelesaikan challenge. Nilai di atas kapasitas 5 ditolak tanpa mengurangi HP. Di Pos 1 tambahkan 2 dengan `isi_air += 2`. Di Pos 2 inisialisasi `air_pos = 0`, gunakan `air_pos += isi_air`, lalu kosongkan tangki dengan `isi_air = 0` dalam satu Run. Setiap unit air yang ditambahkan pada pompa Level 1–3 menjalankan satu siklus animasi dengan audio pompa dan air. Validator masih menerima bentuk kode lama untuk progres yang tersimpan. Level 1 tidak memiliki evaluasi; setelah tiga challenge selesai, pemain hanya perlu bergerak ke FINISH. Nilai akhir mengatur kualitas lencana; aturan membuka level berikutnya mengikuti syarat hasil yang diterapkan game.

## Akun pengujian

Jalankan migrasi dan seeder sebelum memakai akun `admin@admin.com` dengan kata
sandi `admin123`. Akun ini dapat membuka semua level tanpa mengubah progres pemain.

```bash
php artisan migrate --force
php artisan db:seed --class=DebugAdminSeeder
```
