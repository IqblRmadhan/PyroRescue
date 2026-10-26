import level1Challenges from './Level1Challenges.js';
import level2Challenges, { needsLevel2Water } from './Level2Challenges.js';
import { getLevel3Guidance } from './Level3Guidance.js';
import { getChallengeStarterCode } from './ChallengeStarterCode.js';

const guideAnalogies = {
    1: {
        1: {
            title: 'Tangki Berlabel',
            intro: 'Bayangkan variabel sebagai tangki yang diberi nama agar isinya dapat dikenali.',
            rows: [
                { label: 'Nama tangki', text: 'isi_air', type: 'question' },
                { label: 'Nilai yang disimpan', text: '3 unit air', type: 'answer' },
                { label: 'Hasil', text: 'Nama isi_air sekarang mewakili angka 3.', type: 'yes' },
            ],
        },
        2: {
            title: 'Pertambahan Persediaan',
            intro: 'Nilai lama dibaca lebih dulu, lalu hasil pertambahan disimpan kembali.',
            rows: [
                { label: 'Nilai lama', text: 'isi_air berisi 3 unit.', type: 'question' },
                { label: 'Hitung', text: '3 + 2 menghasilkan 5.', type: 'answer' },
                { label: 'Simpan ulang', text: 'isi_air sekarang bernilai 5.', type: 'yes' },
            ],
        },
        3: {
            title: 'Catatan Penyerahan Air',
            intro: 'Bayangkan petugas membaca angka pada tangki lalu menyalinnya ke catatan milik pos.',
            rows: [
                { label: 'Baca', text: 'Lihat nilai yang tersimpan dalam isi_air.', type: 'question' },
                { label: 'Salin', text: 'Catat nilai yang sama ke air_pos.', type: 'answer' },
                { label: 'Ubah sumber', text: 'Tulis isi_air = 0 untuk mengosongkan tangki.', type: 'yes' },
            ],
        },
        4: {
            title: 'Gerbang Pemeriksaan Akhir',
            intro: 'Seperti petugas yang baru boleh pulang setelah memastikan seluruh tugas lapangan selesai.',
            rows: [
                { label: 'Periksa', text: 'Air sudah diterima Pos 2.', type: 'question' },
                { label: 'Tujuan', text: 'Ikuti jalan sampai petak FINISH.', type: 'answer' },
                { label: 'Selesai jika', text: 'Semua challenge telah tercatat.', type: 'yes' },
            ],
        },
    },
    2: {
        1: {
            title: 'Aksi Selang Pemadam',
            intro: 'semprot() adalah perintah untuk menjalankan satu aksi penyemprotan di dalam game.',
            rows: [
                { label: 'Jalankan aksi', text: 'Satu semprot() menghasilkan satu semprotan.', type: 'question' },
                { label: 'Ulangi manual', text: 'Tulis semprot() pada dua baris untuk dua aksi.', type: 'answer' },
                { label: 'Air otomatis', text: 'Setiap aksi mengurangi 1 unit air dalam tangki.', type: 'yes' },
            ],
        },
        2: {
            title: 'Membedah for dan range',
            intro: 'Perulangan menjalankan satu blok kode beberapa kali tanpa menyalin baris yang sama.',
            rows: [
                { label: 'for', text: 'Memulai perulangan untuk setiap nilai yang diberikan range().', type: 'question' },
                { label: 'i', text: 'i adalah variabel penghitung perulangan. Namanya boleh diganti, misalnya putaran atau urutan.', type: 'answer' },
                { label: 'range(n)', text: 'Menentukan bahwa blok kode dijalankan sebanyak n kali. Contoh: range(4) berarti 4 kali.', type: 'answer' },
                { label: 'Tanda :', text: 'Titik dua mengakhiri baris for dan membuka blok kode yang akan diulang.', type: 'answer' },
                { label: 'Indentasi', text: 'Setelah tanda (:), baris berikutnya harus memakai indentasi. Tekan Tab untuk membuat indentasi.', type: 'yes' },
            ],
        },
        3: {
            title: 'Panel Penghitung Semprotan',
            intro: 'Angka pengulangan disimpan pada variabel jumlah_semprot.',
            rows: [
                { label: 'Simpan angka', text: 'Variabel jumlah_semprot menyimpan jumlah semprot yang diperlukan.', type: 'question' },
                { label: 'Baca angka', text: 'range(nama variabel) artinya melakukan perulangan sebanyak angka yang disimpan dalam variabel tersebut.', type: 'answer' },
                { label: 'Ulangi', text: 'for menjalankan semprot() sebanyak nilai itu.', type: 'yes' },
            ],
        },
        4: {
            title: 'Papan Operasi Mandiri',
            intro: 'Seperti daftar pemeriksaan petugas sebelum meninggalkan area kebakaran.',
            rows: [
                { label: 'Persediaan', text: 'Siapkan air yang cukup.', type: 'question' },
                { label: 'Pemadaman', text: 'Gunakan konsep pengulangan yang sudah dipelajari.', type: 'answer' },
                { label: 'Tujuan akhir', text: 'Pastikan api padam lalu capai FINISH.', type: 'yes' },
            ],
        },
    },
};

function bridge(title, message, previous, problem, next) {
    return {
        message,
        analogy: {
            title,
            intro: 'Materi berikutnya tumbuh dari langkah yang baru saja kamu selesaikan.',
            rows: [
                { label: 'Baru dilakukan', text: previous, type: 'yes' },
                { label: 'Masalah', text: problem, type: 'question' },
                { label: 'Solusi berikutnya', text: next, type: 'answer' },
            ],
        },
    };
}

const challengeBridges = {
    1: {
        1: bridge(
            'Tambahkan Persediaan',
            'Tangki menyimpan 3 unit dalam isi_air. Di Pos 1, tulis isi_air += 2. Python membaca 3, menghitung 3 + 2 = 5, lalu menyimpan 5 kembali. Ini setara dengan isi_air = isi_air + 2. Variabel harus berisi nilai sebelum memakai +=.',
            'Menyimpan 3 unit air ke variabel isi_air.',
            'Bagaimana menambah 2 unit tanpa melupakan nilai lama?',
            'Baca isi_air, tambah 2, lalu simpan hasilnya ke isi_air.',
        ),
        2: bridge(
            'Gunakan Nilai yang Sudah Ada',
            'Hasil penjumlahan 5 tersimpan dalam isi_air. Di Pos 2, air_pos = isi_air menyalin nilai itu. isi_air tetap 5 karena penyalinan tidak menghapus sumber. Lalu isi_air = 0 mengubah isi tangki. Jalankan kedua baris berurutan.',
            'Menambah isi_air dari 3 menjadi 5.',
            'Bagaimana Pos 2 menerima 5 unit sambil mengosongkan tangki?',
            'Salin ke air_pos, kemudian ubah isi_air menjadi 0.',
        ),
        3: bridge(
            'Pemeriksaan Misi',
            'Air sudah disimpan, dibawa, lalu diserahkan dengan variabel. Sekarang ikuti jalan menuju FINISH agar seluruh rangkaian misi diperiksa.',
            'Menyimpan 5 unit dari isi_air ke air_pos lalu mengubah isi_air menjadi 0.',
            'Apakah seluruh urutan pengiriman sudah selesai?',
            'Capai FINISH untuk menjalankan evaluasi akhir.',
        ),
    },
};

export function getChallengeBridge(levelNumber, completedChallenge) {
    if (levelNumber >= 2) return null;
    return challengeBridges[levelNumber]?.[completedChallenge] ?? null;
}

// Arahan memakai posisi terkini, bukan hanya checklist yang pernah dicentang.
export function getGuideInstruction({ levelNumber, challengeNumber, state = {} }) {
    if (levelNumber === 3) {
        return getLevel3Guidance(challengeNumber, state).message;
    }
    if (levelNumber === 1) {
        if (challengeNumber === 4) {
            return 'Tiga challenge selesai. Ikuti jalan ke kanan sampai petak FINISH untuk evaluasi hasil misi.';
        }
        if (challengeNumber === 1) {
            return state.atPump
                ? 'Kamu sudah berada di pompa air. isi_air menyimpan jumlah air dalam tangki. Misi: tulis isi_air = 3 untuk menyimpan 3 unit air.'
                : 'Pergi ke pompa air di tepi sungai. Gunakan perintah gerak untuk mencapai penandanya.';
        }
        if (challengeNumber === 2) {
            if (state.water === 5) return 'Penjumlahan selesai. isi_air sekarang 5. Lanjutkan pengiriman ke Pos 2.';
            return state.atPost1
                ? 'Kamu sudah berada di Pos 1. Nilai lama dalam isi_air dapat dihitung lalu disimpan kembali. Misi: gunakan isi_air += 2 agar tangki menjadi 5 unit. Bentuk ini setara dengan isi_air = isi_air + 2.'
                : 'Pergi ke Pos 1 sambil membawa 3 unit air dari pompa. Di sana kamu akan menambah 2 unit.';
        }
        if (state.hasDeliveredWater) return 'Air diterima Pos 2, tangki kosong. Lanjutkan evaluasi dengan menuju FINISH.';
        return state.atPost2
            ? 'Kamu sudah berada di Pos 2. Misi: salin air_pos = isi_air lalu isi_air = 0. Pilihan lainnya adalah menulis air_pos = 0, air_pos += isi_air, lalu isi_air = 0. Jalankan satu urutan lengkap.'
            : 'Pergi ke Pos 2. Bawa 5 unit air untuk diserahkan kepada penjaga pos.';
    }

    if (challengeNumber === 4) {
        return state.fireOut
            ? 'Api evaluasi sudah padam! Pergi ke petak FINISH untuk menyelesaikan misi.'
            : 'Siapkan pasokan air, padamkan api evaluasi, lalu capai FINISH. Gunakan konsep yang sebelumnya sudah kamu pelajari.';
    }
    const completedSprays = state.sprays ?? 0;
    const remaining = Math.max(0, level2Challenges[challengeNumber].requiredWater - completedSprays);
    const waterTarget = challengeNumber === 1 ? 6 : level2Challenges[challengeNumber].requiredWater;
    if (needsLevel2Water(challengeNumber, state.water, state.sprays, level2Challenges)) {
        const refillTarget = completedSprays > 0 ? remaining : waterTarget;
        return state.atPump
            ? `Kamu sudah berada di pompa air! Misi: Isi tangki dengan ${refillTarget} unit air.`
            : 'Pergi ke penanda pompa untuk mengambil air sebelum mendekati api.';
    }
    if (!state.atFire) {
        return 'Pergi ke titik kebakaran dan lakukan pemadaman api.';
    }
    if (challengeNumber === 1) {
        const sprayTask = remaining === 1
            ? 'Misi: lakukan satu semprotan lagi agar api benar-benar padam.'
            : 'Misi: lakukan 2 kali penyemprotan supaya api kebakaran bisa padam.';
        return `Kamu sudah tiba di Challenge 1. semprot() memanggil satu aksi penyemprotan. ${sprayTask}`;
    }
    if (challengeNumber === 2) {
        const sprayTask = completedSprays > 0
            ? `Misi: lakukan ${remaining} semprotan lagi menggunakan perulangan.`
            : 'Misi: jalankan 4 kali penyemprotan menggunakan perulangan.';
        return `Kamu sudah tiba di Challenge 2. Gunakan for dan range() agar semprot() dapat dijalankan berulang tanpa menulis perintah yang sama berkali-kali. ${sprayTask}`;
    }
    return `Kamu sudah tiba di Challenge 3. Variabel jumlah_semprot menyimpan jumlah yang diperlukan. Misi: simpan angka ${remaining} pada variabel jumlah_semprot, lalu gunakan range(nama variabel) agar for menjalankan semprot() sebanyak nilai tersebut.`;
}

export function getGuidePresentation({ levelNumber, challengeNumber, state = {} }) {
    if (levelNumber === 3) return getLevel3Guidance(challengeNumber, state);

    const atLocation = challengeNumber === 1 ? state.atPump
        : challengeNumber === 2 ? state.atPost1 : state.atPost2;
    const starter = getChallengeStarterCode(levelNumber, challengeNumber, {
        ...state,
        atLocation,
    });

    return {
        message: getGuideInstruction({ levelNumber, challengeNumber, state }),
        code: levelNumber === 2 ? '' : starter?.code ?? '',
        analogy: levelNumber === 2
            ? challengeNumber < 4 && state.atFire
                ? guideAnalogies[levelNumber]?.[challengeNumber] ?? null
                : null
            : guideAnalogies[levelNumber]?.[challengeNumber] ?? null,
    };
}

export function canOpenMissionCheck(levelNumber, state = {}) {
    if (levelNumber === 3) return Boolean(state.atObjective);
    if (levelNumber === 2) return Boolean(state.atPump || state.atFire || state.atFinish);
    return Boolean(state.atPump || state.atPost1 || state.atPost2 || state.atFinish);
}

// commands hanya memuat aksi yang dilaporkan selesai oleh scene.
// Kode asli disimpan sebelum editor bisa berubah saat mencapai penanda.
export function explainExecutedCommands({ levelNumber, challengeNumber, commands, code = '', initialWater = 0 }) {
    if (levelNumber > 1 && challengeNumber === 4) return [];

    const messages = [];
    const source = code.split(/\r?\n/).map((line) => line.split('#')[0]).join('\n');
    let water = initialWater;

    for (let index = 0; index < commands.length; index += 1) {
        const command = commands[index];
        if (command.type === 'move') {
            continue;
        } else if (command.type === 'setWater') {
            if (levelNumber !== 2) {
                messages.push(`isi_air = ${command.amount} menyimpan nilai ${command.amount} ke variabel isi_air, mengganti nilai ${water} menjadi ${command.amount}. Tanda = menyimpan nilai, bukan menambahkannya. Di game, jumlah ini menjadi isi tangkimu.`);
            }
            water = command.amount;
        } else if (command.type === 'branch') {
            const selectedBlock = command.result ? 'if' : 'else';
            if (command.operator) {
                const [leftName, rightName] = command.condition.split(command.operator).map(part => part.trim());
                const operatorMeaning = command.operator === '>=' ? 'lebih besar atau sama dengan' : command.operator;
                messages.push(`${leftName} = ${command.leftValue}, ${rightName} = ${command.rightValue}. ${command.operator} berarti ${operatorMeaning}. Hasil pemeriksaan ${command.result ? 'benar (True)' : 'salah (False)'}, sehingga kode di dalam blok ${selectedBlock} dijalankan.`);
            } else {
                const meanings = {
                    jalur_aman: command.result ? 'jalur yang diperiksa aman' : 'jalur yang diperiksa belum aman',
                    api_padam: command.result ? 'api sudah padam' : 'api masih menyala',
                    hewan_terjebak: command.result ? 'bekantan perlu diselamatkan' : 'bekantan tidak terjebak',
                };
                const meaning = meanings[command.condition] ?? `kondisi bernilai ${command.result ? 'benar' : 'salah'}`;
                messages.push(`Pemeriksaan ${command.condition} menghasilkan ${command.result ? 'benar (True)' : 'salah (False)'}: ${meaning}. Karena itu, kode di dalam blok ${selectedBlock} dijalankan.`);
            }
        } else if (command.type === 'rescue') {
            messages.push('Kondisi aman. Bekantan mengikuti saya. Saya harus mengantarnya ke pos sebelum dihitung selamat.');
        } else if (command.type === 'patrol') {
            messages.push('Satwa tidak terjebak. Saya melanjutkan patroli.');
        } else if (command.type === 'conditional') {
            const branch = command.fireOut ? 'if' : command.whenFalse === null ? 'tidak ada blok' : 'else';
            messages.push(`Pemeriksaan api_padam menghasilkan ${command.fireOut ? 'benar (True)' : 'salah (False)'}, sehingga kode di dalam ${branch} dijalankan. Status bekantan sekarang "${command.status}". if memeriksa kondisi. Assignment di dalam blok menyimpan status.`);
        } else if (command.type === 'transferWater') {
            messages.push(`air_pos = isi_air menyalin nilai ${water} ke air_pos. isi_air masih ${water}. Assignment Python tidak menghapus variabel asal.`);
        } else if (command.type === 'initializePostWater') {
            messages.push('air_pos = 0 membuat nilai awal pada catatan Pos 2. Sekarang air_pos dapat ditambah memakai +=.');
        } else if (command.type === 'addPostWater') {
            messages.push(`air_pos += isi_air membaca air_pos yang semula 0, menambahkan ${water} dari isi_air, lalu menyimpan ${water} ke air_pos. isi_air masih ${water}.`);
        } else if (command.type === 'addWater') {
            const operator = /^isi_air[ \t]*\+=[ \t]*2[ \t]*$/m.test(source)
                ? `isi_air += ${command.amount}` : `isi_air = isi_air + ${command.amount}`;
            messages.push(`${operator} membaca nilai lama ${water}, menghitung ${water} + ${command.amount} = ${water + command.amount}, lalu menyimpan hasilnya kembali ke isi_air.`);
            water += command.amount;
        } else if (command.type === 'clearWater') {
            messages.push(`isi_air = 0 mengganti nilai ${water} menjadi 0. air_pos tetap menyimpan ${water} unit yang diserahkan ke Pos 2.`);
            water = 0;
        } else if (command.type === 'spray') {
            let count = 1;
            while (commands[index + 1]?.type === 'spray') {
                count += 1;
                index += 1;
            }
            let concept = 'semprot() memanggil aksi menyemprot satu kali.';
            if (/range\s*\(\s*jumlah_semprot\s*\)/.test(source)) {
                concept = 'Variabel jumlah_semprot menyimpan banyaknya pengulangan. range(jumlah_semprot) membaca nilai itu, dan for mengulang blok semprot() sebanyak nilai tersebut.';
            } else if (/^\s*for\s+/m.test(source)) {
                concept = 'for mengulang blok di bawahnya. range(angka) menentukan banyaknya pengulangan. Tiap semprot() dalam blok dijalankan pada setiap pengulangan.';
            }
            const result = levelNumber === 2
                ? `${concept} Setelah kode dijalankan, ${count} semprotan berhasil. Air di dalam tangki berkurang otomatis dari ${water} menjadi ${water - count}.`
                : `${concept} Pada Run ini, ${count} semprotan berhasil di bagian ini. Setiap semprotan memakai 1 unit air menurut aturan game, sehingga air berubah dari ${water} menjadi ${water - count}.`;
            messages.push(result);
            water -= count;
        }
    }
    return levelNumber === 3 && messages.length > 1 ? [messages.join(' ')] : messages;
}

// Tahan perpindahan challenge/layar hasil sampai semua penjelasan dibaca.
export class GuideDialogue {
    constructor() {
        this.reset();
    }

    get current() {
        return this.messages[0] ?? null;
    }

    start(messages, onComplete = () => {}, { instructionBefore = '', instructionAfter = '' } = {}) {
        const instructionChanged = instructionBefore !== instructionAfter;
        this.messages = [...messages];
        this.onComplete = onComplete;
        if (!this.current) this.next();
        return Boolean(this.current) || instructionChanged;
    }

    next() {
        this.messages.shift();
        if (this.current) return;
        const onComplete = this.onComplete;
        this.reset();
        onComplete?.();
    }

    reset() {
        this.messages = [];
        this.onComplete = null;
    }
}
