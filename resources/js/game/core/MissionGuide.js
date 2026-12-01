import level1Challenges from '../levels/level1/Level1Challenges.js';
import level2Challenges, { needsLevel2Water } from '../levels/level2/Level2Challenges.js';
import { getLevel3Guidance } from '../levels/level3/Level3Guidance.js';
import { getChallengeStarterCode } from './ChallengeStarterCode.js';

const guideAnalogies = {
    1: {
        1: {
            title: 'Tangki Berlabel',
            intro: 'Variabel adalah tempat bernama untuk menyimpan nilai.',
            rows: [
                { label: 'Nama variabel', text: 'isi_air', type: 'question' },
                { label: 'Nilai', text: 'Angka 3 berarti tangki menyimpan 3 unit air.', type: 'answer' },
                { label: 'Penulisan', text: 'isi_air = 3', type: 'yes' },
            ],
        },
        2: {
            title: 'Pertambahan Persediaan',
            intro: 'Operator += menambah nilai lama lalu menyimpan hasilnya kembali.',
            rows: [
                { label: 'Nilai lama', text: 'isi_air berisi 3 unit.', type: 'question' },
                { label: 'Tambahkan', text: 'isi_air += 2 menghitung 3 + 2.', type: 'answer' },
                { label: 'Hasil', text: 'isi_air sekarang berisi 5 unit.', type: 'yes' },
            ],
        },
        3: {
            title: 'Penyerahan Air ke Pos 2',
            intro: 'Buat variabel air_pos untuk menyimpan jumlah air yang diterima Pos 2. Lalu pindahkan air dari tangki dalam tiga langkah.',
            rows: [
                { label: 'Buat variabel', text: 'air_pos = 0 membuat variabel penyimpan air Pos 2 dengan nilai awal 0.', type: 'question' },
                { label: 'Simpan air', text: 'air_pos += isi_air menyimpan 5 unit dari tangki ke dalam air_pos.', type: 'answer' },
                { label: 'Kosongkan', text: 'isi_air = 0 menandai tangki kosong.', type: 'yes' },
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
            intro: 'Satu semprot() menghasilkan satu aksi penyemprotan.',
            rows: [
                { label: 'Semprotan pertama', text: 'Tulis semprot() satu kali.', type: 'question' },
                { label: 'Semprotan kedua', text: 'Tulis semprot() sekali lagi.', type: 'answer' },
                { label: 'Pemakaian air', text: 'Setiap semprotan memakai 1 unit air.', type: 'yes' },
            ],
        },
        2: {
            title: 'Membedah for dan range',
            intro: 'for mengulang perintah tanpa menulis baris yang sama berkali-kali.',
            rows: [
                { label: 'Jumlah pengulangan', text: 'range(4) berarti ulangi sebanyak 4 kali.', type: 'question' },
                { label: 'Blok perintah', text: 'Letakkan semprot() di bawah for.', type: 'answer' },
                { label: 'Indentasi', text: 'Tekan Tab sebelum semprot() agar masuk ke dalam perulangan.', type: 'yes' },
            ],
        },
        3: {
            title: 'Panel Penghitung Semprotan',
            intro: 'Jumlah pengulangan dapat dibaca dari sebuah variabel.',
            rows: [
                { label: 'Simpan jumlah', text: 'jumlah_semprot menyimpan angka yang diperlukan.', type: 'question' },
                { label: 'Baca jumlah', text: 'range(jumlah_semprot) membaca angka tersebut.', type: 'answer' },
                { label: 'Jalankan', text: 'for mengulang semprot() sebanyak nilai itu.', type: 'yes' },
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
            'Asap makin tebal dan jalur berikutnya belum aman. Tangki menyimpan 3 unit dalam isi_air. Di Pos 1, tulis isi_air += 2. Operator += membaca 3 yang sudah ada, menghitung 3 + 2 = 5, lalu menyimpan 5 kembali. Tangki tidak dapat memuat lebih dari 5 unit.',
            'Menyimpan 3 unit air ke variabel isi_air.',
            'Bagaimana menambah 2 unit tanpa melupakan nilai lama?',
            'Baca isi_air, tambah 2, lalu simpan hasilnya ke isi_air.',
        ),
        2: bridge(
            'Gunakan Nilai yang Sudah Ada',
            'Jalur menuju Pos 2 mulai tertutup asap. Tangki sekarang menyimpan 5 unit. Di Pos 2, buat variabel air_pos untuk menyimpan jumlah air yang diterima pos. Beri nilai awal 0 dengan air_pos = 0, lalu simpan 5 unit dari tangki dengan air_pos += isi_air. Terakhir, tulis isi_air = 0 agar tangki kosong. Jalankan ketiga baris berurutan dalam satu Run.',
            'Menambah isi_air dari 3 menjadi 5.',
            'Bagaimana Pos 2 menerima 5 unit sambil mengosongkan tangki?',
            'Mulai air_pos dari 0, tambahkan isi_air, lalu kosongkan tangki.',
        ),
        3: bridge(
            'Pemeriksaan Misi',
            'Pos 2 kembali aman dan suplai air sudah tersampaikan. Air sudah disimpan, dibawa, lalu diserahkan dengan variabel. Sekarang ikuti jalan menuju FINISH agar seluruh rangkaian misi diperiksa.',
            'Menambahkan 5 unit dari isi_air ke air_pos lalu mengubah isi_air menjadi 0.',
            'Apakah seluruh urutan pengiriman sudah selesai?',
            'Capai FINISH untuk menyelesaikan Level 1.',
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
            return 'Tiga challenge selesai. Ikuti jalan ke kanan sampai petak FINISH untuk menyelesaikan level.';
        }
        if (challengeNumber === 1) {
            return state.atPump
                ? 'Misi: Buat variabel dengan nama isi_air dengan nilai 3.'
                : 'Misi: Pergi ke pompa air.';
        }
        if (challengeNumber === 2) {
            if (state.water === 5) return 'Misi: Pergi ke Pos 2 sambil membawa 5 unit air.';
            return state.atPost1
                ? 'Misi: Tambahkan nilai isi_air sebanyak 2 dengan isi_air += 2.'
                : 'Misi: Pergi ke Pos 1.';
        }
        if (state.hasDeliveredWater) return 'Misi: Pergi ke FINISH.';
        return state.atPost2
            ? 'Misi: Buat variabel dengan nama air_pos dengan nilai 0. | Tambahkan isi_air ke air_pos. | Kosongkan isi_air dengan nilai 0.'
            : 'Misi: Pergi ke Pos 2.';
    }

    if (challengeNumber === 4) {
        return state.fireOut
            ? 'Misi: Pergi ke FINISH.'
            : 'Misi: Isi tangki, padamkan api, lalu pergi ke FINISH.';
    }
    const completedSprays = state.sprays ?? 0;
    const remaining = Math.max(0, level2Challenges[challengeNumber].requiredWater - completedSprays);
    const waterTarget = challengeNumber === 1 ? 6 : level2Challenges[challengeNumber].requiredWater;
    if (needsLevel2Water(challengeNumber, state.water, state.sprays, level2Challenges)) {
        const refillTarget = completedSprays > 0 ? remaining : waterTarget;
        return state.atPump
            ? `Misi: Buat variabel dengan nama isi_air dengan nilai ${refillTarget}.`
            : 'Misi: Pergi ke pompa air.';
    }
    if (!state.atFire) {
        return 'Misi: Pergi ke titik api.';
    }
    if (challengeNumber === 1) {
        return remaining === 1
            ? 'Misi: Jalankan semprot() satu kali lagi.'
            : 'Misi: Jalankan semprot() sebanyak 2 kali.';
    }
    if (challengeNumber === 2) {
        return completedSprays > 0
            ? `Misi: Buat perulangan ${remaining} kali untuk semprot().`
            : 'Misi: Buat perulangan 4 kali untuk semprot().';
    }
    return `Misi: Buat variabel dengan nama jumlah_semprot dengan nilai ${remaining}. | Buat perulangan sejumlah jumlah_semprot untuk semprot().`;
}

export function getGuidePresentation({ levelNumber, challengeNumber, state = {} }) {
    if (levelNumber === 3) return getLevel3Guidance(challengeNumber, state);

    const atLocation = challengeNumber === 1 ? state.atPump
        : challengeNumber === 2 ? state.atPost1 : state.atPost2;
    const starter = getChallengeStarterCode(levelNumber, challengeNumber, {
        ...state,
        atLocation,
    });
    const level1Topics = {
        1: state.atPump && state.water !== 3 ? 'MATERI BARU · MEMBUAT VARIABEL' : '',
        2: state.atPost1 && state.water !== 5 ? 'OPERATOR PENAMBAHAN VARIABEL' : '',
        3: state.atPost2 && !state.hasDeliveredWater ? 'MENGGUNAKAN NILAI VARIABEL' : '',
    };
    const level2Topics = {
        2: 'MATERI BARU · PERULANGAN FOR DAN RANGE',
        3: 'VARIABEL DALAM PERULANGAN',
    };

    return {
        message: getGuideInstruction({ levelNumber, challengeNumber, state }),
        // Kisi-kisi tetap ditulis otomatis di editor, tidak perlu diduplikasi di dialog Level 1/2.
        code: levelNumber === 1 || levelNumber === 2 ? '' : starter?.code ?? '',
        topic: levelNumber === 2 && state.atFire
            ? level2Topics[challengeNumber] ?? ''
            : level1Topics[challengeNumber] ?? '',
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
                if (levelNumber === 3 && challengeNumber === 2
                    && leftName === 'isi_air' && rightName === 'kebutuhan_air') {
                    messages.push(`Air di tangki: isi_air = ${command.leftValue}. Api perlu: kebutuhan_air = ${command.rightValue}. Karena ${command.leftValue} ${command.result ? 'cukup untuk' : 'belum cukup untuk'} ${command.rightValue}, hasilnya ${command.result ? 'True' : 'False'}. Jadi kode ${selectedBlock} dijalankan.`);
                } else {
                    messages.push(`${leftName} = ${command.leftValue}, ${rightName} = ${command.rightValue}. ${command.operator} berarti ${operatorMeaning}. Hasil pemeriksaan ${command.result ? 'benar (True)' : 'salah (False)'}, sehingga kode di dalam blok ${selectedBlock} dijalankan.`);
                }
            } else {
                const meanings = {
                    jalur_aman: command.result ? 'jalur yang diperiksa aman' : 'jalur yang diperiksa belum aman',
                    api_padam: command.result ? 'api sudah padam' : 'api masih menyala',
                    bekantan_terjebak: command.result ? 'bekantan perlu diselamatkan' : 'bekantan tidak terjebak',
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
            messages.push('air_pos = 0 membuat variabel untuk menyimpan air yang diterima Pos 2, dengan nilai awal 0. Sekarang air_pos dapat menyimpan air dari tangki memakai +=.');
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
            } else if (levelNumber === 3 && challengeNumber === 2
                && /range\s*\(\s*kebutuhan_air\s*\)/.test(source)) {
                concept = 'range(kebutuhan_air) berarti ulangi semprot() sesuai jumlah air yang dibutuhkan api.';
            } else if (/^\s*for\s+/m.test(source)) {
                concept = 'for mengulang blok di bawahnya. range(angka) menentukan banyaknya pengulangan. Tiap semprot() dalam blok dijalankan pada setiap pengulangan.';
            }
            const result = levelNumber === 2
                ? `${concept} Setelah kode dijalankan, ${count} semprotan berhasil. Air di dalam tangki berkurang otomatis dari ${water} menjadi ${water - count}.`
                : levelNumber === 3 && challengeNumber === 2
                    ? `${concept} semprot() dilakukan ${count} kali. Setiap semprotan memakai 1 unit air, jadi air berubah dari ${water} menjadi ${water - count}.`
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
