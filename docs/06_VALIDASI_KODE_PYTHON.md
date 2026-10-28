# Validasi Kode Python Sederhana

## Tujuan

Versi awal PyroRescue tidak perlu menjadi interpreter Python penuh.

Cukup dukung syntax yang digunakan dalam tiga level.

```text
ambil kode
→ rapikan baris
→ cari pola yang didukung
→ ambil nilai
→ cek konsep
→ kirim aksi ke Phaser
```

## Jangan lakukan ini di Laravel

```php
exec();
shell_exec();
system();
```

Jangan mengeksekusi kode pemain bebas di server.

## Contoh `resources/js/game/core/CodeValidator.js`

```js
export default class CodeValidator {
    validateVariable(code, requiredWater) {
        const variablePattern = /isi_air\s*=\s*(\d+)/;

        const variableMatch = code.match(variablePattern);

        if (!variableMatch) {
            return {
                syntaxValid: false,
                conceptValid: false,
                missionSuccess: false,
                message: 'Buat variabel isi_air terlebih dahulu.'
            };
        }

        const water = Number(variableMatch[1]);

        return {
            syntaxValid: true,
            conceptValid: true,
            missionSuccess: water === requiredWater,
            message: water === requiredWater
                ? 'Variabel isi_air sudah tepat.'
                : 'Nilai isi_air belum sesuai.',
            actions: {
                water
            }
        };
    }
}
```

## Validator loop

```js
validateLoop(code, requiredCount) {
    const loopPattern =
        /for\s+\w+\s+in\s+range\(\s*(\d+)\s*\)\s*:\s*\n\s+semprot\(\)/;

    const match = code.match(loopPattern);

    if (!match) {
        return {
            syntaxValid: false,
            conceptValid: false,
            missionSuccess: false,
            message: 'Gunakan for dan range().'
        };
    }

    const count = Number(match[1]);

    return {
        syntaxValid: true,
        conceptValid: true,
        missionSuccess: count === requiredCount,
        message: count === requiredCount
            ? 'Jumlah perulangan tepat.'
            : 'Periksa jumlah perulangannya.',
        actions: {
            sprayCount: count
        }
    };
}
```

## Validator conditional Level 3

Level 3 memakai parser terbatas dalam `resources/js/game/levels/level3/Level3Validator.js`. Parser menerima
assignment `isi_air` dan variabel bilangan lokal, `for ... in range(...)`,
aksi `semprot()`, `selamatkan_bekantan()`, `lanjut_patroli()`, empat arah peta,
serta percabangan berdasarkan kondisi dunia game. Contoh:

```python
if api_padam:
    selamatkan_bekantan()
else:
    bawah(1)
```

Kondisi yang disediakan game ialah `api_padam`, `bekantan_terjebak`,
`jalur_aman`, `isi_air`, dan `kebutuhan_air`. Perbandingan `>=` menerima jumlah
yang lebih besar maupun tepat sama. Header dan indentasi diperiksa pada seluruh
program, termasuk cabang yang tidak dijalankan. Assignment terhadap kondisi
dunia, `mundur()`, fungsi bebas, import, dan ekspresi di luar subset ditolak.
Maksimal 120 baris dan 120 aksi per Run; ekspansi loop diperiksa sebelum aksi.

Interpreter mengembalikan aksi `branch` yang memuat kondisi, hasil True/False,
operator, dan nilai kiri/kanan. Data ini dipakai dialog untuk menjelaskan alasan
blok `if` atau `else` dijalankan. Scene mengevaluasi kondisi lagi setelah aksi
sebelumnya selesai. Keberhasilan misi ditentukan dari keadaan scene serta uji
semua cabang, bukan hanya hasil pada kondisi dunia yang sedang aktif.

## Keterbatasan

Regex hanya cocok untuk prototype.

Jika nanti perlu lebih fleksibel, validator bisa ditingkatkan ke parser atau AST. Jangan lakukan itu sebelum gameplay dasar selesai.
