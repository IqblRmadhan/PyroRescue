# Kejelasan Materi dan Jalur Level 3

## Intent

Level 3 harus memakai arah peta yang konkret, menjelaskan hasil kondisi True dan
False dengan bahasa pemula, serta mengurangi isi dialog agar misi percabangan
mudah dipindai.

## Pendekatan

- Perbaikan teks saja ditolak karena validator dan gerakan karakter akan tetap
  bertentangan dengan peta.
- Alias lama tetap diterima tetapi disembunyikan ditolak karena pemain masih
  dapat memakai `mundur()` walaupun materi melarangnya.
- Dipilih perubahan menyeluruh pada validator, state misi, petunjuk, feedback,
  autocomplete, dialog, tes, dan dokumentasi.

## Perilaku

- Level 3 tidak menerima atau menampilkan `mundur()`. Gerakan ke selatan memakai
  `bawah(1)`.
- Keputusan jalur Challenge 3 mengikuti jalan horizontal pada map:
  `jalur_aman=True` menjalankan `kanan(2)` sampai penanda; False menjalankan
  `kiri(2)` untuk menjauh. Kondisi awal Challenge 3 adalah True.
- Dialog keputusan menyebut variabel yang harus diperiksa: `jalur_aman`,
  `isi_air`, `kebutuhan_air`, `api_padam`, dan `hewan_terjebak` sesuai misi.
- Materi `>=` menjelaskan nilai kiri, nilai kanan, arti “lebih besar atau sama
  dengan”, serta hubungan True→if dan False→else.
- Feedback cabang menjelaskan arti nilai boolean. Untuk perbandingan numerik,
  feedback menyertakan nilai aktual kedua variabel dan tetap ringkas.
- Shortcut Level 3 hanya berisi `atas(1)`, `bawah(1)`, `kanan(1)`, dan `kiri(1)`,
  sama seperti Level 2.
- Kisi-kisi tetap dimasukkan ke editor pada titik belajar, tetapi tidak diulang
  dalam dialog Level 3.
- Materi Challenge 3 diringkas menjadi maksimal empat kartu keputusan.

## Non-goals

Tidak mengubah posisi api, bekantan, pompa, atau kebutuhan semprotan.
