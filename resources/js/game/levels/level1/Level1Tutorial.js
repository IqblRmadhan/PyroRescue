export const level1TutorialSteps = [
    {
        target: '#game-container',
        eyebrow: '01 / PETA MISI',
        title: 'Lihat dan geser peta',
        text: 'Ini area tempat pemadam bergerak. Klik lalu seret untuk melihat bagian peta lain. Geser dua jari di touchpad untuk menggeser peta, atau cubit untuk zoom.',
        note: 'Logo PyroRescue di atas akan membawamu kembali ke menu.',
    },
    {
        target: '.game-hud',
        eyebrow: '02 / STATUS',
        title: 'Pantau air dan HP',
        text: 'Angka di samping tetes air menunjukkan isi tangki. Bar HP dimulai dari 100 dan menentukan kualitas badge. Checklist di bawah judul challenge menunjukkan target yang harus diselesaikan.',
        note: 'Pada challenge latihan, kode salah tidak mengurangi HP dan tabrakan mengurangi 5 HP. Penalti penuh hanya berlaku saat evaluasi.',
    },
    {
        target: '#code-editor',
        eyebrow: '03 / PYROPAD',
        title: 'Tulis perintah di sini',
        text: 'PyroPad adalah tempat menulis kode untuk mengendalikan pemadam. Perintah dijalankan dari baris paling atas ke bawah. Saat mengetik, kamu bisa memilih saran perintah.',
        note: 'Kamu bisa menjalankan kode sedikit demi sedikit. Kesalahan akan dijelaskan oleh pemandu.',
    },
    {
        target: '#code-editor',
        eyebrow: '04 / BERJALAN DI PETA',
        title: 'Gunakan perintah arah',
        text: 'Perintah gerak membuat pemain berjalan di peta. Tulis jumlah petak di dalam tanda kurung. Contoh kanan(2) membuat pemain berjalan dua petak ke kanan.',
        commands: [
            ['atas(angka)', 'pemain berjalan sejumlah petak ke atas'],
            ['bawah(angka)', 'pemain berjalan sejumlah petak ke bawah'],
            ['kiri(angka)', 'pemain berjalan sejumlah petak ke kiri'],
            ['kanan(angka)', 'pemain berjalan sejumlah petak ke kanan'],
        ],
        note: 'PyroRescue tidak memakai maju(), karena hasilnya dapat berubah mengikuti arah hadap pemain. Gunakan atas(), bawah(), kiri(), atau kanan() agar arah perjalanan selalu jelas.',
    },
    {
        target: '.game-buttons',
        eyebrow: '05 / AKSI KODE',
        title: 'Jalankan atau bersihkan kode',
        text: 'Run Code menjalankan kode yang kamu tulis. Hapus membersihkan seluruh isi PyroPad supaya kamu bisa mulai mengetik ulang.',
        note: 'Periksa pesan pemandu setelah menjalankan kode untuk mengetahui hasilnya.',
    },
    {
        target: '.game-map-controls',
        eyebrow: '06 / KONTROL GAME',
        title: 'Temukan tujuan dan bantuan',
        text: 'Tekan tombol bidik untuk melihat tujuan aktif di peta. Hint memberi petunjuk saat kamu buntu, sedangkan Setelan berisi Musik, SFX, Ulangi Challenge, dan keluar ke menu.',
        note: 'Kamera akan kembali sendiri ke pemadam setelah menunjukkan tujuan selama beberapa detik.',
    },
    {
        target: '#material-open',
        eyebrow: '07 / BELAJAR',
        title: 'Buka materi saat perlu',
        text: 'Baca Materi membuka penjelasan Python dan kamus perintah. Lihat juga checklist di bawah judul challenge. Kotaknya tercentang otomatis ketika target selesai.',
        note: 'Cara Bermain bisa kamu buka kembali melalui tombol di bagian bawah halaman.',
    },
    {
        target: '#game-container',
        mapFocus: 'water',
        eyebrow: '08 / TITIK BIRU',
        title: 'Berdiri di titik biru',
        text: 'Kamera sekarang mengarah ke penanda biru dekat pompa. Gerakkan pemadam sampai berdiri tepat di atas titik itu. Di sana kamu dapat menjalankan kode untuk mengambil air.',
        note: 'Lingkaran yang berdenyut membantu menunjukkan petak yang harus dituju.',
    },
    {
        target: '#game-container',
        mapFocus: 'challenge',
        eyebrow: '09 / TITIK MERAH',
        title: 'Berdiri di titik merah',
        text: 'Kamera bergeser ke contoh penanda merah di Pos 1. Penanda merah menunjukkan tempat menyelesaikan challenge. Berdirilah tepat di atasnya, tulis kode di PyroPad, lalu tekan Run Code.',
        note: 'Ikuti penanda merah yang sesuai dengan challenge aktif.',
    },
    {
        target: '#game-container',
        mapFocus: 'finish',
        eyebrow: '10 / FINISH',
        title: 'Akhiri misi di FINISH',
        text: 'Selesaikan ketiga challenge dan evaluasi sebelum menuju FINISH. Semua misi yang tuntas membuka level berikutnya, berapa pun sisa HP. Persentase hanya menentukan kualitas badge yang muncul dari kanan layar.',
        note: 'Kesalahan saat latihan tidak langsung menghukum percobaan kode. Kamera kembali ke pemadam setelah Cara Bermain ditutup.',
    },
];

const movementCommands = [
    ['atas(angka)', 'pemain berjalan sejumlah petak ke atas'],
    ['bawah(angka)', 'pemain berjalan sejumlah petak ke bawah'],
    ['kiri(angka)', 'pemain berjalan sejumlah petak ke kiri'],
    ['kanan(angka)', 'pemain berjalan sejumlah petak ke kanan'],
];

export const level2TutorialSteps = [
    {
        target: '#game-container',
        eyebrow: '01 / PETA MISI',
        title: 'Ikuti penanda di peta',
        text: 'Titik biru menunjukkan pompa air dan titik merah menunjukkan lokasi api yang harus ditangani. Gunakan tombol Lihat Tujuan jika kamu kehilangan arah.',
        note: 'Peta dapat digeser dengan klik lalu seret, atau dengan dua jari pada touchpad.',
    },
    {
        target: '#code-editor',
        eyebrow: '02 / BERJALAN',
        title: 'Gerakkan pemadam dengan kode',
        text: 'Setiap angka di dalam tanda kurung adalah jumlah petak yang ditempuh. Contoh bawah(3) berarti turun tiga petak.',
        commands: movementCommands,
        note: 'Jalankan perintah sesuai urutan baris agar pemadam tidak keluar dari jalan.',
    },
    {
        target: '#code-editor',
        eyebrow: '03 / PEMADAMAN',
        title: 'Semprot api di titik merah',
        text: 'Berdirilah tepat di titik merah, lalu tulis semprot() untuk mengurangi api satu kali. Setiap semprotan memakai satu unit air.',
        note: 'Isi tangki di titik biru sebelum api dipadamkan.',
    },
    {
        target: '#code-editor',
        eyebrow: '04 / PERULANGAN',
        title: 'Ulangi semprotan dengan for',
        text: 'Gunakan for dan range() ketika api perlu beberapa semprotan. Baris semprot() di bawah for harus menjorok empat spasi.',
        note: 'Contoh: for i in range(2): lalu semprot() pada baris berikutnya dengan indentasi.',
    },
    {
        target: '.game-map-controls',
        eyebrow: '05 / BANTUAN',
        title: 'Gunakan tujuan, misi, dan hint',
        text: 'Lihat Tujuan menyorot lokasi aktif, Cek Misi menjelaskan tugas saat tiba di titiknya, dan Hint memberi petunjuk tambahan.',
        note: 'Baca Materi dapat dibuka kapan saja untuk melihat contoh dan aturan Python.',
    },
];

export const level3TutorialSteps = [
    {
        target: '#game-container',
        eyebrow: '01 / PETA PENYELAMATAN',
        title: 'Ikuti titik tujuan',
        text: 'Titik biru menandai pompa dan titik merah menandai lokasi misi. Hindari jalan yang tertutup kabut karena HP akan berkurang.',
        note: 'Gunakan Lihat Tujuan untuk melihat lokasi yang harus didatangi berikutnya.',
    },
    {
        target: '#code-editor',
        eyebrow: '02 / BERJALAN',
        title: 'Pilih arah dengan perintah',
        text: 'Angka dalam tanda kurung menunjukkan jumlah petak. Contoh kiri(2) berarti bergerak dua petak ke kiri.',
        commands: movementCommands,
        note: 'Susun perintah dari atas ke bawah dan tetaplah di jalan yang aman.',
    },
    {
        target: '#code-editor',
        eyebrow: '03 / IF DAN ELSE',
        title: 'Pilih tindakan dari kondisi',
        text: 'if menjalankan tindakan ketika kondisi benar. else menjalankan pilihan lain ketika kondisi salah. Baris di dalam blok harus menjorok empat spasi.',
        note: 'Kondisi seperti api_padam dan jalur_aman disediakan oleh game.',
    },
    {
        target: '.game-map-controls',
        eyebrow: '04 / BANTUAN',
        title: 'Cek misi saat tiba di titiknya',
        text: 'Datangi titik tujuan lebih dahulu, lalu tekan Cek Misi untuk membaca penjelasan dan materi yang sedang dipelajari.',
        note: 'Hint memberi petunjuk tanpa langsung mengisi jawaban di PyroPad.',
    },
];

export const level1SequenceStarterCode = 'atas(...)\nkanan(...)';

export const level1SequenceTutorialSteps = [
    {
        target: '#game-container',
        mapFocus: 'water',
        eyebrow: '01 / TUJUAN PERTAMA',
        title: 'Temukan pompa air',
        text: 'Tim sudah tiba di lokasi. Kamera menunjukkan titik biru di dekat pompa yang harus kamu capai lebih dahulu.',
        note: 'Untuk sampai ke sana, karakter perlu menjalankan beberapa perintah gerak secara berurutan.',
    },
    {
        target: '#code-editor',
        eyebrow: '02 / SEQUENCE',
        title: 'Susun urutan perjalanan',
        text: 'PyroPad sudah berisi kerangka atas(...), lalu kanan(...). Ganti setiap ... dengan jumlah petak yang tepat. Setiap baris dijalankan dari atas ke bawah.',
        note: 'Urutan perintah disebut sequence. Jika urutannya berubah, jalur yang ditempuh karakter juga berubah.',
    },
    {
        target: '.game-buttons',
        eyebrow: '03 / COBA LANGSUNG',
        title: 'Jalankan sequence',
        text: 'Tekan Run Code setelah kedua angka terisi. Karakter akan mengikuti urutanmu menuju titik biru. Sesampainya di pompa, PyroPad akan memberi kisi-kisi berikutnya.',
        note: 'Checklist Challenge 1 akan tercentang sambil kamu bermain. Cara Bermain di bawah halaman dapat dibuka kembali kapan saja.',
        nextLabel: 'Coba sequence',
    },
];

export class Level1Tutorial {
    constructor(root) {
        this.root = root;
        this.spotlight = root.querySelector('.level1-tutorial__spotlight');
        this.card = root.querySelector('.level1-tutorial__card');
        this.eyebrow = root.querySelector('[data-tutorial-eyebrow]');
        this.title = root.querySelector('[data-tutorial-title]');
        this.text = root.querySelector('[data-tutorial-text]');
        this.note = root.querySelector('[data-tutorial-note]');
        this.commands = root.querySelector('[data-tutorial-commands]');
        this.progress = root.querySelector('[data-tutorial-progress]');
        this.back = root.querySelector('[data-tutorial-back]');
        this.next = root.querySelector('[data-tutorial-next]');
        this.skip = root.querySelector('[data-tutorial-skip]');
        this.page = document.getElementById('prototype-page');
        this.stepIndex = 0;
        this.opened = false;
        this.onClose = () => {};
        this.previousFocus = null;
        this.mapScene = null;

        this.back.addEventListener('click', () => this.showStep(this.stepIndex - 1));
        this.next.addEventListener('click', () => this.stepIndex === this.activeSteps.length - 1
            ? this.close() : this.showStep(this.stepIndex + 1));
        this.skip.addEventListener('click', () => this.close('skipped'));
        this.root.addEventListener('keydown', (event) => this.handleKeydown(event));
        window.addEventListener('resize', () => this.updateSpotlight());
        window.addEventListener('scroll', () => this.updateSpotlight(), { passive: true });
    }

    setMapScene(scene) {
        this.mapScene = scene;
    }

    open(onClose = () => {}, { steps = level1TutorialSteps } = {}) {
        if (this.opened) return;
        this.opened = true;
        this.activeSteps = steps;
        this.onClose = onClose;
        this.previousFocus = document.activeElement;
        this.root.hidden = false;
        this.page.inert = true;
        document.body.classList.add('level1-tutorial-is-open');
        this.showStep(0);
    }

    openSequence(onClose = () => {}) {
        this.open(onClose, { steps: level1SequenceTutorialSteps });
    }

    showStep(index) {
        this.stepIndex = Math.max(0, Math.min(index, this.activeSteps.length - 1));
        const step = this.activeSteps[this.stepIndex];
        const target = document.querySelector(step.target);
        if (step.mapFocus) this.mapScene?.focusTutorialMarker?.(step.mapFocus);
        else this.mapScene?.restoreTutorialCamera?.();
        this.eyebrow.textContent = step.eyebrow;
        this.title.textContent = step.title;
        this.text.textContent = step.text;
        this.note.textContent = step.note;
        this.commands.replaceChildren(...(step.commands ?? []).map(([command, meaning]) => {
            const item = document.createElement('div');
            const code = document.createElement('code');
            code.textContent = command;
            const description = document.createElement('span');
            description.textContent = meaning;
            item.append(code, description);
            return item;
        }));
        this.commands.hidden = !step.commands;
        this.progress.textContent = `${this.stepIndex + 1} / ${this.activeSteps.length}`;
        this.back.hidden = this.stepIndex === 0;
        this.next.textContent = this.stepIndex === this.activeSteps.length - 1
            ? step.nextLabel ?? 'Mulai bermain' : 'Lanjut';
        this.card.classList.toggle('level1-tutorial__card--left',
            Boolean(target?.getBoundingClientRect().left > window.innerWidth / 2));
        if (window.innerWidth <= 700) target?.scrollIntoView({ block: 'start', behavior: 'instant' });
        this.updateSpotlight();
        requestAnimationFrame(() => this.updateSpotlight());
        this.next.focus({ preventScroll: true });
    }

    updateSpotlight() {
        if (!this.opened) return;
        const target = document.querySelector(this.activeSteps[this.stepIndex].target);
        if (!target) return;
        const bounds = target.getBoundingClientRect();
        this.card.classList.toggle('level1-tutorial__card--top',
            window.innerWidth <= 700 && bounds.top > window.innerHeight * 0.48);
        const padding = 7;
        this.spotlight.style.left = `${Math.max(4, bounds.left - padding)}px`;
        this.spotlight.style.top = `${Math.max(4, bounds.top - padding)}px`;
        this.spotlight.style.width = `${Math.max(0, Math.min(window.innerWidth - Math.max(4, bounds.left - padding) - 4, bounds.width + padding * 2))}px`;
        this.spotlight.style.height = `${Math.max(0, Math.min(window.innerHeight - Math.max(4, bounds.top - padding) - 4, bounds.height + padding * 2))}px`;
    }

    handleKeydown(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            this.close('skipped');
        }
        if (event.key !== 'Tab') return;
        const buttons = [this.skip, this.back, this.next].filter(button => !button.hidden);
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }

    close(reason = 'completed') {
        if (!this.opened) return;
        this.opened = false;
        this.root.hidden = true;
        this.page.inert = false;
        document.body.classList.remove('level1-tutorial-is-open');
        this.mapScene?.restoreTutorialCamera?.();
        this.previousFocus?.focus?.({ preventScroll: true });
        this.onClose(reason);
    }
}
