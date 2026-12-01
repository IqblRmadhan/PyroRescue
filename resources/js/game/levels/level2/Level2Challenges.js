import { level2Map } from './Level2Map.js';

// Nomor challenge mengikuti area: tengah, kanan atas, kanan bawah, lalu evaluasi.
// Kekuatan aset: LEVEL2-C1 = 2 semprotan, LEVEL2-C2 = 4, LEVEL2-C3 = 3,
// dan LEVEL2-EVAL = 5 semprotan.
const challenges = {
    1: {
        title: 'Challenge 1 - Mengenal Semprotan',
        effect: 'Di game, tiap semprot() menjalankan satu aksi dan mengurangi satu unit air. Jumlah yang diperlukan terlihat pada checklist dan ikon api.',
        description: 'Buat variabel dengan nama isi_air dengan nilai 6, pergi ke api, lalu jalankan semprot() 2 kali.',
        texture: 'fireC1',
        requiredWater: 2,
        targets: [
            { key: 'water', label: 'Buat variabel isi_air dengan nilai 6' },
            { key: 'location', label: 'Pergi ke penanda api tengah' },
            { key: 'fire', label: 'Jalankan semprot() sebanyak 2 kali' },
        ],
        example: 'print("Siap")\nprint("Siap")',
        lesson: 'Setiap baris perintah menjalankan satu aksi. Pada contoh Python umum, dua baris print menghasilkan dua keluaran. Di PyroRescue, satu pemanggilan semprot() menghasilkan satu semprotan dan mengurangi satu unit air. Hitung jumlah aksi yang diminta pada checklist.',
        hints: [
            'Datangi pompa bertanda biru terlebih dahulu. Gunakan isi_air untuk mengisi 6 unit; api pertama memerlukan dua panggilan semprot().',
            'Dari awal challenge: kanan(17), isi tangki dengan 6 unit air, bawah(3), kanan(2), lalu tulis semprot() pada dua baris. Jalankan tiap perintah sesuai urutan.',
        ],
        nextMessage: 'Titik api tengah berhasil dipadamkan. Empat unit air masih tersisa; angin membawa asap ke kanan atas. Langsung menuju Challenge 2 sebelum api menyebar lagi.',
    },
    2: {
        title: 'Challenge 2 - Mengulang Semprotan',
        effect: 'Di game, perulangan dapat menjalankan aksi semprot() beberapa kali dari satu blok kode. Banyaknya giliran perlu sesuai kebutuhan api.',
        description: 'Pergi ke api kedua, lalu buat perulangan 4 kali untuk menjalankan semprot().',
        texture: 'fireC2',
        requiredWater: 4,
        targets: [
            { key: 'location', label: 'Pergi ke penanda api kanan atas' },
            { key: 'fire', label: 'Buat perulangan 4 kali untuk semprot()' },
        ],
        example: 'for nomor in range(3):\n    print(nomor)',
        lesson: 'for mengulang blok kode. range(3) menghasilkan tiga giliran dengan nilai 0, 1, dan 2; nomor berubah pada tiap giliran. Tanda : membuka blok, dan empat spasi menandai baris di dalamnya. Di PyroPad, tekan Tab setelah : untuk membuat indentasi. Sesuaikan banyak giliran dengan kebutuhan misi.',
        hints: [
            'Kembali ke jalan utama, lalu ikuti jalan atas ke kanan. Gunakan for dan range() untuk empat semprotan; baris semprot() harus menjorok ke kanan.',
            'Dari awal challenge: kiri(2), atas(6), kanan(13), bawah(2), kanan(4). Lalu tulis for i in range(4): dan tekan Tab untuk memberi indentasi pada semprot() di baris berikutnya.',
        ],
        nextMessage: 'Api kanan atas berhasil dikendalikan, tetapi tangki telah kosong. Gerombolan asap bergerak ke bawah. Isi ulang 3 unit di pompa bawah sebelum menuju Challenge 3.',
    },
    3: {
        title: 'Challenge 3 - Variabel dalam Perulangan',
        effect: 'Di game, variabel jumlah_semprot dapat dibaca oleh range() untuk menentukan banyaknya semprotan. Tentukan nilainya dari kebutuhan api.',
        description: 'Buat variabel dengan nama isi_air dengan nilai 3, pergi ke api ketiga, lalu buat variabel dengan nama jumlah_semprot dengan nilai 3.',
        texture: 'fireC3',
        requiredWater: 3,
        targets: [
            { key: 'water', label: 'Buat variabel isi_air dengan nilai 3' },
            { key: 'location', label: 'Pergi ke penanda api kanan bawah' },
            { key: 'fire', label: 'Buat variabel jumlah_semprot dengan nilai 3 untuk perulangan' },
        ],
        example: 'jumlah_sapaan = 2\nfor nomor in range(jumlah_sapaan):\n    print("Halo")',
        lesson: 'range() juga dapat membaca variabel. Pada contoh, jumlah_sapaan bernilai 2 sehingga teks ditampilkan dua kali. Jika nilainya berubah, banyak pengulangan ikut berubah tanpa menulis ulang blok for. Dalam misi, nilai variabel pengulang harus mengikuti kebutuhan api.',
        hints: [
            'Ikuti jalan menuju pompa bawah untuk mengisi 3 unit. Di api, simpan banyak semprotan dalam jumlah_semprot lalu gunakan variabel itu di range().',
            'Dari awal challenge: bawah(2), kanan(4), bawah(14), lalu isi_air = 3. Setelah itu atas(3), tulis jumlah_semprot = 3, for i in range(jumlah_semprot):, lalu semprot() berindentasi.',
        ],
        nextMessage: 'Tiga titik latihan telah aman. Evaluasi terakhir menunggumu di jalur bawah, di mana satu api masih menyala dan tidak ada petunjuk langkah demi langkah.',
    },
    4: {
        title: 'Evaluasi Akhir - Padamkan Api',
        description: 'Buat variabel dengan nama isi_air dengan nilai 5, padamkan api dengan perulangan, lalu pergi ke FINISH.',
        texture: 'fireEval',
        requiredWater: 5,
        targets: [
            { key: 'water', label: 'Buat variabel isi_air dengan nilai 5' },
            { key: 'location', label: 'Temukan petak semprot terakhir' },
            { key: 'fire', label: 'Gunakan variabel sebagai jumlah perulangan semprot() 5 kali' },
            { key: 'finish', label: 'Capai petak FINISH' },
        ],
        example: '',
        lesson: '',
        hints: [],
    },
};

export function getLevel2WaterTarget(challengeNumber, definitions = challenges) {
    const number = Number(challengeNumber);
    if (number === 1) return 6;
    return definitions[number].requiredWater;
}

export function getLevel2WaterCapacity() {
    return 6;
}

export function isLevel2WaterTargetComplete(challengeNumber, water, definitions = challenges) {
    const target = getLevel2WaterTarget(challengeNumber, definitions);

    return Number(challengeNumber) === 4 ? water >= target : water === target;
}

export function needsLevel2Water(challengeNumber, water, sprays = 0, definitions = challenges) {
    const number = Number(challengeNumber);
    const completedSprays = Number.isFinite(Number(sprays)) ? Math.max(0, Number(sprays)) : 0;
    const currentWater = Number.isFinite(Number(water)) ? Number(water) : 0;
    const remainingSprays = Math.max(0, definitions[number].requiredWater - completedSprays);

    if (number === 1 && completedSprays === 0) {
        return !isLevel2WaterTargetComplete(number, currentWater, definitions);
    }

    return currentWater < remainingSprays;
}

export function canBeginLevel2Spraying(challengeNumber, sprays, water, definitions = challenges) {
    return Number(challengeNumber) !== 1
        || Number(sprays) > 0
        || isLevel2WaterTargetComplete(1, water, definitions);
}

export function getPumpAnimationCycleCount(amount, currentWater = 0) {
    return Number.isSafeInteger(amount) && amount > 0 ? Math.max(0, amount - currentWater) : 0;
}

export function getFirePresentation(number, challengeNumber, sprays, definitions = challenges) {
    const fireNumber = Number(number);
    const requiredSprays = definitions[fireNumber].requiredWater;
    const isActive = fireNumber === challengeNumber;
    const completed = fireNumber < challengeNumber || (isActive && sprays >= requiredSprays);

    if (completed) {
        return {
            completed: true,
            label: fireNumber === 4
                ? 'EVALUASI AKHIR • PADAM'
                : `CHALLENGE ${fireNumber} • PADAM`,
            markerState: 'completed',
        };
    }

    if (fireNumber === 4) {
        return { completed: false, label: 'EVALUASI AKHIR', markerState: 'visible' };
    }

    const remaining = isActive ? requiredSprays - sprays : requiredSprays;
    const label = isActive && sprays > 0
        ? `CHALLENGE ${fireNumber} • SISA ${remaining} SEMPROT`
        : `CHALLENGE ${fireNumber} • ${remaining}× SEMPROT`;

    return { completed: false, label, markerState: 'visible' };
}

export function isPlayerNearBurningFire(
    { column, row, challengeNumber, sprays },
    definitions = challenges,
    map = level2Map,
) {
    const radius = 2;

    return Object.entries(map.fires).some(([number, fire]) => {
        const presentation = getFirePresentation(number, challengeNumber, sprays, definitions);
        if (presentation.completed) return false;

        return Math.abs(column - fire.action.column) <= radius
            && Math.abs(row - fire.action.row) <= radius;
    });
}

export default challenges;
