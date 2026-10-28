import { level3Map as map } from './Level3Map.js';

// Submisi berurutan; jarak gerak disesuaikan dengan grid map.
const step = (label, instruction, target, behavior = null, hud = [], hints = []) => ({
    label, instruction, target, behavior, hud, hints,
});

export function getLevel3WaterTarget(challenge, stepIndex) {
    return {
        '1:1': 4,
        '2:2': 5,
        '3:3': 5,
    }[`${challenge}:${stepIndex}`] ?? null;
}

export function shouldShowLevel3RouteMarker(challenge, stepIndex) {
    const challengeNumber = Number(challenge);
    const step = Number(stepIndex);
    return (challengeNumber === 1 && step === 2)
        || (challengeNumber === 3 && [0, 1].includes(step));
}

const challenges = {
    1: {
        title: 'Challenge 1 - Patroli dan Penyelamatan Pertama', texture: 'fireC1', requiredWater: 2,
        description: 'Siapkan air, gunakan jalur_aman untuk memilih jalan, periksa api_padam, lalu evakuasi bekantan pertama.',
        steps: [
            step('Menuju Pos Evakuasi', 'Ikuti jembatan dari hutan kiri ke pondok tengah-kiri. Capai penanda Pos Evakuasi.', map.post, null, [], ['Ikuti jalan dan jembatan sampai penanda Pos Evakuasi.']),
            step('Mengambil 4 unit air', 'Datangi titik biru di pompa persimpangan tengah. Setelah tiba, isi tangki dengan 4 unit air melalui PyroPad.', map.pump.action, null, ['water'], ['Untuk mengambil 4 unit air di pompa, gunakan variabel isi_air untuk menyimpan jumlahnya.', 'Isi tangki dengan kode isi_air = 4.']),
            step('Memilih jalur dengan jalur_aman', 'Datangi persimpangan berkabut. Jika jalur_aman benar (True), kode atas(3) di dalam if dijalankan. Jika salah (False), kode kanan(2) di dalam else dijalankan melalui jalur alternatif.', map.crossing, 'route', ['route'], ['Gunakan if jalur_aman: untuk memilih arah.', 'Blok if memakai atas(3). Blok else memakai kanan(2).']),
            step('Padamkan api area pertama', 'Datangi api pertama. Gunakan variabel perulangan i dan range(2) agar semprot() dijalankan tepat 2 kali.', map.fires[1].action, null, ['water', 'fire'], ['Gunakan range(2) agar semprot() dijalankan dua kali.', 'Isi blok for hanya dengan satu aksi semprot().']),
            step('Selamatkan bekantan', 'Di dekat bekantan, periksa variabel api_padam. Jika benar (True), kode penyelamatan di dalam if dijalankan. Jika salah (False), kode bawah(1) di dalam else dijalankan untuk menjauh.', map.fires[1].action, 'rescue', ['fire', 'animal'], ['api_padam benar ketika api sudah padam.', 'Selamatkan hanya ketika hasil pemeriksaan api benar.']),
            step('Mengantar bekantan pertama', 'Bekantan mengikuti kamu. Bawa kembali ke Pos Evakuasi di pondok tengah-kiri.', map.post, null, ['animal'], ['Ikuti jembatan kembali menuju Pos Evakuasi.']),
        ],
        example: 'if api_padam:\n    selamatkan_bekantan()\nelse:\n    bawah(1)',
        lesson: 'Jika kondisi benar (True), kode di dalam if dijalankan. Jika kondisi salah (False), kode di dalam else dijalankan. Indentasi menandai isi blok. Kondisi api_padam berasal dari game. Gunakan atas, bawah, kanan, dan kiri sesuai arah pada peta.',
        effect: 'Setelah api padam, bekantan mengikuti pemain. Hitungan selamat bertambah ketika tiba di pos.',
        hints: ['Perhatikan penanda merah dan tujuan submisi. Kondisi pada HUD berasal dari dunia game.', 'Bandingkan keadaan aman dan berbahaya. Gunakan if serta else agar keduanya tertangani.', 'Susun if kondisi: lalu tindakan berindentasi. Sejajarkan else: dengan if. Gunakan kamus untuk memilih tindakan.'],
    },
    2: {
        title: 'Challenge 2 - Krisis Air dan Evakuasi Kedua', texture: 'fireC3', requiredWater: 3,
        description: 'Bandingkan isi_air dengan kebutuhan_air, lalu periksa bekantan_terjebak dan api_padam secara bertingkat.',
        steps: [
            step('Menuju menara pengamatan', 'Ikuti jalan ke menara di pulau tengah-bawah. Cari bekantan kedua di pulau bawah.', map.tower, null, [], ['Ikuti jalan menuju menara di pulau bagian bawah.']),
            step('Membandingkan isi_air dan kebutuhan_air', 'Datangi api kedua. isi_air menyimpan air di tangki, sedangkan kebutuhan_air menyimpan jumlah semprotan yang diperlukan. Gunakan >= untuk memeriksa apakah persediaan cukup.', map.fires[2].action, 'water', ['water', 'fire'], ['Bandingkan isi_air dengan kebutuhan_air memakai >=; air yang sama banyak juga cukup.', 'Dalam cabang air cukup, ulangi semprot() sebanyak kebutuhan_air. Jika kurang, gunakan kiri(1).', 'Susun if isi_air >= kebutuhan_air: lalu for i in range(kebutuhan_air): dengan semprot() berindentasi; else: berisi kiri(1).']),
            step('Mengisi ulang tangki', 'Kembali ke pompa persimpangan tengah. Setelah tiba, isi ulang tangki hingga 5 unit melalui PyroPad.', map.evaluationPump.action, null, ['water'], ['Di pompa, beri nilai baru pada variabel isi_air agar tangki terisi penuh.', 'Ketik isi_air = 5 di PyroPad, lalu jalankan.']),
            step('Memadamkan dengan variabel kebutuhan_air', 'Kembali ke api kedua. Bandingkan isi_air >= kebutuhan_air, lalu gunakan kebutuhan_air sebagai jumlah perulangan semprot(). Api membutuhkan 3 semprotan.', map.fires[2].action, 'water', ['water', 'fire'], ['Periksa isi_air >= kebutuhan_air sebelum menyemprot.', 'Di dalam if, gunakan for i in range(kebutuhan_air): dan satu semprot() berindentasi. Pada else, gunakan kiri(1).']),
            step('Memeriksa bekantan_terjebak dan api_padam', 'Periksa bekantan_terjebak terlebih dahulu. Jika benar, kode di dalam if memeriksa api_padam. Selamatkan hanya ketika kedua pemeriksaan benar. Jika api masih menyala, gunakan kiri(1) menuju jalan aman. Jika bekantan_terjebak salah, kode lanjut_patroli() di dalam else dijalankan.', map.fires[2].action, 'nested', ['fire', 'animal'], ['Mulai dengan if bekantan_terjebak:, lalu periksa api_padam di dalamnya.', 'Gunakan kiri(1) jika api masih menyala dan lanjut_patroli() jika bekantan_terjebak salah.']),
            step('Mengantar bekantan kedua', 'Antar bekantan kedua ke Pos Evakuasi. Dua bekantan harus tercatat selamat sebelum operasi utara.', map.post, null, ['animal'], ['Bawa bekantan yang mengikuti pemain kembali ke Pos Evakuasi.']),
        ],
        example: 'if isi_air >= kebutuhan_air:\n    for i in range(kebutuhan_air):\n        semprot()\nelse:\n    kiri(1)',
        lesson: '>= berarti lebih besar atau sama dengan. Air yang tepat sama dengan kebutuhan juga cukup. if dapat berada di dalam if lain: periksa hewan terlebih dahulu, lalu keadaan api. Nilai bekantan_terjebak, api_padam, dan kebutuhan_air disediakan game.',
        effect: 'Air kurang membuat pemain kembali ke kiri satu petak di jalan aman. Air cukup dapat memadamkan api. Penyelamatan menunggu kondisi aman.',
        hints: ['Periksa isi_air dan kebutuhan_air sebelum memutuskan tindakan.', 'Air yang sama banyak dengan kebutuhan harus diterima. Pisahkan pemeriksaan hewan dari pemeriksaan api.', 'Gunakan if isi_air >= kebutuhan_air: dengan for di dalamnya. Untuk satwa, tempatkan if api_padam: di dalam if bekantan_terjebak:.'],
    },
    3: {
        title: 'Challenge 3 - Habitat Terisolasi', requiredWater: 4,
        description: 'Gunakan jalur_aman, bekantan_terjebak, dan api_padam untuk memeriksa habitat secara berurutan.',
        steps: [
            step('Menuju titik pemeriksaan', 'Capai titik merah di pusat persimpangan berbentuk tanda tambah. Jalur utara dan timur tertutup kabut, tetapi pusat persimpangan tetap aman.', map.northCrossing, null, ['route'], ['Dari Pos Evakuasi, naik ke jalan mendatar lalu ikuti jembatan ke kanan menuju persimpangan berbentuk tanda tambah.']),
            step('Memilih jalur dengan if-elif-else', 'Periksa jalur_atas_aman terlebih dahulu. Jika tidak aman, periksa jalur_kiri_aman. Pada kondisi saat ini jalur kiri aman, sehingga kiri(2) langsung membawa operasi ke misi berikutnya.', map.northCrossing, 'routeHorizontal', ['route'], ['Gunakan if jalur_atas_aman: untuk memilih atas(3).', 'Gunakan elif jalur_kiri_aman: untuk memilih kiri(2), lalu else dengan bawah(1).']),
            step('Memeriksa 3 variabel keselamatan', 'Periksa bekantan_terjebak, jalur_aman, lalu api_padam secara berurutan. Jika semuanya benar, kode penyelamatan dijalankan. Jika jalur atau api salah, kode kiri(1) dijalankan menuju checkpoint.', map.fires[4].action, 'habitat', ['fire', 'animal', 'route'], ['Periksa bekantan_terjebak, lalu jalur_aman dan api_padam secara berurutan.', 'Kedua kondisi berbahaya kembali ke checkpoint dengan kiri(1).']),
            step('Menyiapkan air operasi akhir', 'Bekantan ketiga belum dievakuasi. Kembali ke pompa, lalu isi tangki hingga 5 unit melalui PyroPad untuk menyiapkan operasi terakhir.', map.evaluationPump.action, null, ['water'], ['Gunakan assignment pada isi_air untuk menyiapkan tangki penuh di pompa.', 'Ketik isi_air = 5 agar tersedia cukup air untuk evaluasi.']),
            step('Mencapai checkpoint evaluasi', 'Kembali ke penanda aman di sebelah habitat pulau kiri atas. Bawa tangki penuh untuk evaluasi.', map.evaluationStart, null, ['water'], ['Checkpoint aman berada satu petak di sebelah kiri habitat.']),
        ],
        example: 'if bekantan_terjebak:\n    if jalur_aman:\n        if api_padam:\n            selamatkan_bekantan()\n        else:\n            kiri(1)\n    else:\n        kiri(1)\nelse:\n    lanjut_patroli()',
        lesson: 'Percabangan bersarang memeriksa syarat berurutan. Periksa satwa, akses, lalu api sebelum menyelamatkan. Kondisi berbahaya mengembalikan pemain ke checkpoint aman.',
        effect: 'Pemeriksaan menghentikan penyelamatan berbahaya. Bekantan ketiga diselamatkan pada evaluasi.',
        hints: ['Mulai dari bekantan_terjebak, lalu periksa jalur_aman dan api_padam.', 'Jika jalur atau api belum aman, gunakan kiri(1) menuju checkpoint yang sama.', 'Gunakan tiga tingkat if sesuai urutan variabel. Sejajarkan setiap else dengan if pasangannya.'],
    },
    4: {
        title: 'Evaluasi - Operasi Penyelamatan Terakhir', texture: 'fireEval', requiredWater: 4,
        description: 'Gabungkan lima variabel kondisi, percabangan bersarang, dan perulangan untuk operasi terakhir.',
        steps: [
            step('Menuju habitat terakhir', 'Dekati penanda habitat di pulau kiri atas dari checkpoint aman.', map.fires[4].action, null, ['water', 'fire', 'animal', 'route']),
            step('Memadamkan dan menyelamatkan', 'Gunakan if api_padam untuk menyelamatkan bekantan. Jika api belum padam, gunakan elif isi_air >= kebutuhan_air lalu for i in range(kebutuhan_air) untuk menjalankan semprot(). Jalankan kode yang sama lagi setelah api padam.', map.fires[4].action, 'evaluation', ['water', 'fire', 'animal']),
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
