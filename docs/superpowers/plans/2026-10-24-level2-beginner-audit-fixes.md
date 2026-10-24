# Level 2 Beginner Audit Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Memperbaiki seluruh inkonsistensi Level 2 yang dapat menyesatkan pemain pemula.

**Architecture:** Pertahankan konfigurasi Level 2 sebagai sumber aturan misi. Scene menegakkan syarat air saat aksi dijalankan, kamera memilih tujuan berdasarkan target misi, dan validator memberi pesan khusus untuk kesalahan perulangan pemula.

**Tech Stack:** Vanilla JavaScript, Phaser.js 3, Node test runner, Laravel Blade.

**Spec:** `docs/superpowers/specs/2026-10-24-level2-beginner-audit-fixes-design.md`

## Global Constraints

- Pertahankan C1 = 2, C2 = 4, C3 = 3, dan evaluasi = 5 semprotan.
- Evaluasi tidak boleh menampilkan jawaban kode lengkap.
- Jangan menambah dependency dan jangan mengubah petak interaksi.
- Jangan commit atau push perubahan.

## Review Focus

- C1 dengan 2 unit air tidak boleh dapat mulai menyemprot.
- Kamera C1 tetap menunjuk pompa sampai tepat 6 unit tersedia.
- Kamera evaluasi menunjuk FINISH setelah api padam.
- `range(0)` dan `for` tanpa `:` menghasilkan pesan khusus.
- Evaluasi membedakan loop literal dari loop yang memakai variabel dengan arahan yang jelas.

---

### Task 1: Selaraskan rute dan aturan air Challenge 1

**Files:**
- Modify: `resources/js/game/Level2Challenges.js`
- Modify: `resources/js/game/scenes/Level2Scene.js`
- Test: `tests/js/Level2Presentation.test.js`

**Interfaces:**
- Produces: `canBeginLevel2Spraying(challengeNumber, sprays, water, definitions): boolean`

- [x] Tambahkan tes gagal untuk rute C1 dan aturan 6 unit sebelum semprotan pertama.
- [x] Jalankan tes terarah dan pastikan gagal karena perilaku belum ada.
- [x] Perbaiki hint dan gunakan helper aturan air di scene.
- [x] Jalankan tes terarah sampai lulus.

### Task 2: Selaraskan tujuan kamera

**Files:**
- Modify: `resources/js/game/MissionCamera.js`
- Modify: `resources/js/game/main.js`
- Test: `tests/js/MissionCamera.test.js`

**Interfaces:**
- Consumes: `getLevel2WaterTarget(challengeNumber, definitions)`
- Produces: target kamera berupa petak pompa, api aktif, atau FINISH.

- [x] Tambahkan tes gagal untuk C1 berisi 2 unit dan evaluasi yang apinya sudah padam.
- [x] Jalankan tes dan pastikan kedua kasus gagal dengan target lama.
- [x] Gunakan target air misi dan prioritaskan FINISH setelah evaluasi padam.
- [x] Samakan pemicu kamera otomatis di `main.js` dengan target air misi.
- [x] Jalankan tes terarah sampai lulus.

### Task 3: Perjelas evaluasi dan feedback perulangan

**Files:**
- Modify: `resources/js/game/Level2Challenges.js`
- Modify: `resources/js/game/CodeValidator.js`
- Test: `tests/js/Level2Validator.test.js`
- Test: `tests/js/Level2Presentation.test.js`

**Interfaces:**
- Produces: pesan khusus untuk `range(0)`, `for` tanpa `:`, dan loop literal pada evaluasi.

- [x] Tambahkan tes gagal untuk ketiga kesalahan serta teks target evaluasi.
- [x] Jalankan tes dan pastikan gagal karena pesan masih umum.
- [x] Tambahkan deteksi minimal pada parser yang ada dan perjelas target evaluasi tanpa memberi jawaban lengkap.
- [x] Jalankan tes terarah sampai lulus.

### Task 4: Dokumentasi dan verifikasi menyeluruh

**Files:**
- Modify: `docs/05_LEVEL_DAN_CHALLENGE.md`
- Modify: `docs/08_PHASER_DAN_UI.md`

- [x] Perbarui aturan C1, perilaku kamera evaluasi, feedback validator, dan koordinat C2 `(1445,240)`.
- [x] Jalankan `npm test` dan pastikan seluruh tes lulus tanpa kegagalan.
- [x] Jalankan `npm run build` dan pastikan build selesai dengan exit code 0.
- [x] Tinjau diff agar perubahan hanya menyentuh lingkup audit dan perubahan pengguna tetap terjaga.

### Task 5: Selaraskan kamera setelah semprotan sebagian

**Files:**
- Modify: `resources/js/game/Level2Challenges.js`
- Modify: `resources/js/game/MissionGuide.js`
- Modify: `resources/js/game/MissionCamera.js`
- Modify: `resources/js/game/main.js`
- Test: `tests/js/MissionCamera.test.js`
- Test: `tests/js/MissionGuide.test.js`
- Test: `tests/js/Level2Validator.test.js`

**Interfaces:**
- Produces: `needsLevel2Water(challengeNumber, water, sprays, definitions): boolean`
- Updates: `shouldFocusLevel2ObjectiveAfterWaterChange(challenge, initialWater, currentWater, sprays, definitions): boolean`

- [x] Tambahkan tes gagal untuk C1/C3/evaluasi setelah semprotan sebagian dan C2 yang kehabisan air.
- [x] Jalankan tes terarah dan pastikan target kamera lama gagal.
- [x] Terapkan satu aturan kebutuhan air pada dialog, kamera, dan pemicu kamera otomatis.
- [x] Benahi nama serta rute pada tes parser C1.
- [x] Jalankan tes terarah, seluruh suite, dan build.
