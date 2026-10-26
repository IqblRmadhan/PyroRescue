import { level3Map as map } from './Level3Map.js';

// Submisi berurutan; jarak gerak disesuaikan dengan grid map.
const step = (label, instruction, target, behavior = null, hud = [], hints = []) => ({
    label, instruction, target, behavior, hud, hints,
});

export function getLevel3WaterTarget(challenge, stepIndex) {
    return {
        '1:1': 4,
        '2:2': 5,
        '3:4': 5,
    }[`${challenge}:${stepIndex}`] ?? null;
}

export function shouldShowLevel3RouteMarker(challenge, stepIndex) {
    return Number(challenge) === 1 && Number(stepIndex) === 2;
}

const challenges = {
    1: {
        title: 'Challenge 1 - Patroli dan Penyelamatan Pertama', texture: 'fireC1', requiredWater: 2,
        description: 'Siapkan air, gunakan jalur_aman untuk memilih jalan, periksa api_padam, lalu evakuasi bekantan pertama.',
        steps: [
            step('Menuju Pos Evakuasi', 'Ikuti jembatan dari hutan kiri ke pondok tengah-kiri. Capai penanda Pos Evakuasi.', map.post, null, [], ['Ikuti jalan dan jembatan sampai penanda Pos Evakuasi.']),
            step('Mengambil 4 unit air', 'Datangi titik biru di pompa persimpangan tengah. Setelah tiba, isi tangki dengan 4 unit air melalui PyroPad.', map.pump.action, null, ['water'], ['PyroPad dibiarkan kosong. Ketik sendiri kode untuk mengisi tangki dengan 4 unit air.']),
            step('Memilih jalur dengan jalur_aman', 'Datangi persimpangan berkabut. Jika jalur_aman benar (True), kode atas(3) di dalam if dijalankan. Jika salah (False), kode kanan(2) di dalam else dijalankan melalui jalur alternatif.', map.crossing, 'route', ['route'], ['Gunakan if jalur_aman: untuk memilih arah.', 'Blok if memakai atas(3). Blok else memakai kanan(2).']),
            step('Memadamkan api dengan perulangan i', 'Datangi api pertama. Gunakan variabel perulangan i dan range(2) agar semprot() dijalankan tepat 2 kali.', map.fires[1].action, null, ['water', 'fire'], ['Gunakan range(2) agar semprot() dijalankan dua kali.', 'Isi blok for hanya dengan satu aksi semprot().']),
            step('Memeriksa variabel api_padam', 'Di dekat bekantan, periksa variabel api_padam. Jika benar (True), kode penyelamatan di dalam if dijalankan. Jika salah (False), kode bawah(1) di dalam else dijalankan untuk menjauh.', map.fires[1].action, 'rescue', ['fire', 'animal'], ['api_padam benar ketika api sudah padam.', 'Selamatkan hanya ketika hasil pemeriksaan api benar.']),
            step('Mengantar bekantan pertama', 'Bekantan mengikuti kamu. Bawa kembali ke Pos Evakuasi di pondok tengah-kiri.', map.post, null, ['animal'], ['Ikuti jembatan kembali menuju Pos Evakuasi.']),
        ],
        example: 'if api_padam:\n    selamatkan_bekantan()\nelse:\n    bawah(1)',
        lesson: 'Jika kondisi benar (True), kode di dalam if dijalankan. Jika kondisi salah (False), kode di dalam else dijalankan. Indentasi menandai isi blok. Kondisi api_padam berasal dari game. Gunakan atas, bawah, kanan, dan kiri sesuai arah pada peta.',
        effect: 'Setelah api padam, bekantan mengikuti pemain. Hitungan selamat bertambah ketika tiba di pos.',
        hints: ['Perhatikan penanda merah dan tujuan submisi. Kondisi pada HUD berasal dari dunia game.', 'Bandingkan keadaan aman dan berbahaya. Gunakan if serta else agar keduanya tertangani.', 'Susun if kondisi: lalu tindakan berindentasi; sejajarkan else: dengan if. Gunakan kamus untuk memilih tindakan.'],
    },
    2: {
        title: 'Challenge 2 - Krisis Air dan Evakuasi Kedua', texture: 'fireC3', requiredWater: 3,
        description: 'Bandingkan isi_air dengan kebutuhan_air, lalu periksa hewan_terjebak dan api_padam secara bertingkat.',
        steps: [
            step('Menuju menara pengamatan', 'Ikuti jalan ke menara di pulau tengah-bawah. Cari bekantan kedua di pulau bawah.', map.tower, null, [], ['Ikuti jalan menuju menara di pulau bagian bawah.']),
            step('Membandingkan isi_air dan kebutuhan_air', 'Datangi api kedua. isi_air menyimpan air di tangki, sedangkan kebutuhan_air menyimpan jumlah semprotan yang diperlukan. Gunakan >= untuk memeriksa apakah persediaan cukup.', map.fires[2].action, 'water', ['water', 'fire'], ['Tanda >= berarti lebih besar atau sama dengan.', 'Gunakan range(kebutuhan_air) di dalam blok if.']),
            step('Mengisi ulang tangki', 'Kembali ke pompa persimpangan tengah. Setelah tiba, isi ulang tangki hingga 5 unit melalui PyroPad.', map.evaluationPump.action, null, ['water'], ['PyroPad dibiarkan kosong. Ketik sendiri kode untuk mengisi tangki hingga 5 unit air.']),
            step('Memadamkan dengan variabel kebutuhan_air', 'Kembali ke api kedua. Bandingkan isi_air >= kebutuhan_air, lalu gunakan kebutuhan_air sebagai jumlah perulangan semprot(). Api membutuhkan 3 semprotan.', map.fires[2].action, 'water', ['water', 'fire'], ['Periksa air terlebih dahulu, lalu jalankan satu semprot() di dalam for.', 'Jumlah perulangan dibaca dari kebutuhan_air.']),
            step('Memeriksa hewan_terjebak dan api_padam', 'Periksa hewan_terjebak terlebih dahulu. Jika benar, kode di dalam if memeriksa api_padam. Selamatkan hanya ketika kedua pemeriksaan benar; jika hewan_terjebak salah, kode lanjut_patroli() di dalam else dijalankan.', map.fires[2].action, 'nested', ['fire', 'animal'], ['Mulai dengan if hewan_terjebak:, lalu periksa api_padam di dalamnya.', 'Gunakan lanjut_patroli() ketika pemeriksaan hewan_terjebak salah.']),
            step('Mengantar bekantan kedua', 'Antar bekantan kedua ke Pos Evakuasi. Dua bekantan harus tercatat selamat sebelum operasi utara.', map.post, null, ['animal'], ['Bawa bekantan yang mengikuti pemain kembali ke Pos Evakuasi.']),
        ],
        example: 'if isi_air >= kebutuhan_air:\n    for i in range(kebutuhan_air):\n        semprot()\nelse:\n    bawah(1)',
        lesson: '>= berarti lebih besar atau sama dengan. Air yang tepat sama dengan kebutuhan juga cukup. if dapat berada di dalam if lain: periksa hewan terlebih dahulu, lalu keadaan api. Nilai hewan_terjebak, api_padam, dan kebutuhan_air disediakan game.',
        effect: 'Air kurang membuat pemain turun ke petak aman. Air cukup dapat memadamkan api; penyelamatan menunggu kondisi aman.',
        hints: ['Periksa isi_air dan kebutuhan_air sebelum memutuskan tindakan.', 'Air yang sama banyak dengan kebutuhan harus diterima. Pisahkan pemeriksaan hewan dari pemeriksaan api.', 'Gunakan if isi_air >= kebutuhan_air: dengan for di dalamnya. Untuk satwa, tempatkan if api_padam: di dalam if hewan_terjebak:.'],
    },
    3: {
        title: 'Challenge 3 - Habitat Terisolasi', requiredWater: 4,
        description: 'Gunakan jalur_aman, hewan_terjebak, dan api_padam untuk memeriksa habitat secara berurutan.',
        steps: [
            step('Menuju titik pemeriksaan', 'Capai persimpangan jembatan tengah untuk memeriksa jalan di sisi kanan.', map.northWatch, null, ['route'], ['Ikuti jalan menuju persimpangan jembatan bagian tengah.']),
            step('Memeriksa variabel jalur_aman', 'Periksa variabel jalur_aman di jalan mendatar. Jika benar, kode kanan(2) di dalam if dijalankan menuju penanda. Jika salah, kode kiri(2) di dalam else dijalankan untuk kembali.', map.northWatch, 'routeHorizontal', ['route'], ['Gunakan kanan(2) pada blok if dan kiri(2) pada blok else.']),
            step('Mencapai titik pemeriksaan kanan', 'Capai penanda di kanan persimpangan. Setelah diperiksa, kembali ikuti jalan menuju habitat.', map.alternative, null, ['route'], ['Penanda berada dua petak di kanan pada jalan yang sama.']),
            step('Memeriksa 3 variabel keselamatan', 'Periksa hewan_terjebak, jalur_aman, lalu api_padam secara berurutan. Jika semuanya benar, kode penyelamatan dijalankan. Jika jalur atau api salah, kode kiri(1) dijalankan menuju checkpoint.', map.fires[4].action, 'habitat', ['fire', 'animal', 'route'], ['Periksa hewan_terjebak, lalu jalur_aman dan api_padam secara berurutan.', 'Kedua kondisi berbahaya kembali ke checkpoint dengan kiri(1).']),
            step('Menyiapkan air operasi akhir', 'Bekantan ketiga belum dievakuasi. Kembali ke pompa, lalu isi tangki hingga 5 unit melalui PyroPad untuk menyiapkan operasi terakhir.', map.evaluationPump.action, null, ['water'], ['PyroPad dibiarkan kosong. Ketik sendiri kode untuk mengisi tangki hingga 5 unit air.']),
            step('Mencapai checkpoint evaluasi', 'Kembali ke penanda aman di sebelah habitat pulau kiri atas. Bawa tangki penuh untuk evaluasi.', map.evaluationStart, null, ['water'], ['Checkpoint aman berada satu petak di sebelah kiri habitat.']),
        ],
        example: 'if hewan_terjebak:\n    if jalur_aman:\n        if api_padam:\n            selamatkan_bekantan()\n        else:\n            kiri(1)\n    else:\n        kiri(1)\nelse:\n    lanjut_patroli()',
        lesson: 'Percabangan bersarang memeriksa syarat berurutan. Periksa satwa, akses, lalu api sebelum menyelamatkan. Kondisi berbahaya mengembalikan pemain ke checkpoint aman.',
        effect: 'Pemeriksaan menghentikan penyelamatan berbahaya. Bekantan ketiga diselamatkan pada evaluasi.',
        hints: ['Mulai dari hewan_terjebak, lalu periksa jalur_aman dan api_padam.', 'Jika jalur atau api belum aman, gunakan kiri(1) menuju checkpoint yang sama.', 'Gunakan tiga tingkat if sesuai urutan variabel. Sejajarkan setiap else dengan if pasangannya.'],
    },
    4: {
        title: 'Evaluasi - Operasi Penyelamatan Terakhir', texture: 'fireEval', requiredWater: 4,
        description: 'Gabungkan lima variabel kondisi, percabangan bersarang, dan perulangan untuk operasi terakhir.',
        steps: [
            step('Menuju habitat terakhir', 'Dekati penanda habitat di pulau kiri atas dari checkpoint aman.', map.fires[4].action, null, ['water', 'fire', 'animal', 'route']),
            step('Memeriksa seluruh variabel operasi', 'Gunakan jalur_aman, hewan_terjebak, api_padam, isi_air, dan kebutuhan_air. Tangani setiap kemungkinan, padamkan api dengan perulangan, lalu selamatkan bekantan ketika seluruh kondisi aman.', map.fires[4].action, 'evaluation', ['water', 'fire', 'animal', 'route']),
            step('Menyerahkan bekantan ketiga', 'Antar bekantan yang mengikuti kamu ke Pos Evakuasi di bagian tengah-kiri.', map.post, null, ['animal']),
            step('Mencapai gerbang akhir', 'Ketiga api padam dan ketiga bekantan di pos. Capai FINISH di ujung jembatan kanan, dekat pulau timur.', map.finish),
        ],
        example: '', lesson: '', effect: '', hints: [],
    },
};
for (const definition of Object.values(challenges)) {
    definition.targets = definition.steps.map((mission, index) => ({ key: `step-${index}`, label: mission.label }));
}
export function getLevel3Hints(challengeNumber, stepIndex) {
    return challenges[challengeNumber]?.steps[stepIndex]?.hints ?? [];
}
export default challenges;
