# Audio PyroRescue dengan ElevenLabs

PyroRescue memakai 21 aset audio: 19 efek suara termasuk ambience api, serta
musik menu dan musik game. Aset dibuat satu kali lewat perintah Laravel, lalu
browser memutar file MP3 yang tersimpan di `public/assets/audio/elevenlabs`.
API key tidak pernah dikirim ke JavaScript atau halaman pemain.

## Menyiapkan API key

1. Di ElevenLabs, buat API key dengan akses **Sound Effects** dan **Music**.
   Music API memerlukan paket berbayar. Akses Text to Speech tidak diperlukan
   untuk efek dan musik yang saat ini ada di game.
2. Isi nilai berikut di `.env` proyek:

   ```env
   ELEVENLABS_API_KEY=isi_api_key_anda
   ```

3. Jalankan `php artisan config:clear` jika konfigurasi Laravel pernah di-cache.
   Jangan menaruh API key dalam variabel `VITE_`, Blade, atau JavaScript.

Jika XAMPP menampilkan `cURL error 60` saat membuat audio, isi
`ELEVENLABS_CA_BUNDLE` di `.env` dengan path absolut menuju berkas CA bundle
yang tepercaya (format PEM), lalu jalankan `php artisan config:clear`.
Verifikasi TLS tetap aktif.

## Membuat audio

Lihat daftar dan status file tanpa memakai kredit API:

```bash
php artisan audio:generate-elevenlabs --list
```

Buat semua aset:

```bash
php artisan audio:generate-elevenlabs
```

Atau buat bertahap:

```bash
php artisan audio:generate-elevenlabs --type=effects
php artisan audio:generate-elevenlabs --type=music
php artisan audio:generate-elevenlabs --only=fire
```

Perintah melewati file yang sudah ada. Gunakan `--force` bersama `--only=nama`
untuk membuat ulang satu aset. Setiap permintaan generasi memakai kredit
ElevenLabs. Prompt dan durasi tiap suara ada di `config/elevenlabs_audio.php`.

## Cara game memilih audio

- Efek suara game mencoba MP3 ElevenLabs terlebih dahulu dan memakai WAV lama
  jika MP3 belum ada atau gagal dimuat.
- Musik menu dan game memakai MP3 ElevenLabs. Dua WAV musik lama telah dihapus.
- Tidak ada panggilan ElevenLabs dari browser saat pemain membuka game.
- Preferensi mute Musik dan SFX tetap sama seperti sebelumnya.

Efek suara memakai endpoint `POST /v1/sound-generation` dengan model
`eleven_text_to_sound_v2`. Musik memakai `POST /v1/music` dengan model
`music_v1`. Keduanya menghasilkan `mp3_44100_128`, sehingga tidak memerlukan
konversi WAV lokal.

Jika akun belum memiliki akses Music API dan mengembalikan HTTP 402, perintah
otomatis mencoba Sound Effects API untuk membuat loop musik instrumental
30 detik. Dengan demikian audio tetap dapat diganti tanpa mematikan verifikasi
TLS atau membocorkan API key ke browser.
