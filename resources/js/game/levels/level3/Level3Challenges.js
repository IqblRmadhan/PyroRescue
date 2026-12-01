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
            step('Buat isi_air bernilai 4', 'Buat variabel dengan nama isi_air dengan nilai 4 di pompa.', map.pump.action, null, ['water'], ['Untuk mengambil 4 unit air di pompa, gunakan variabel isi_air untuk menyimpan jumlahnya.', 'Isi tangki dengan kode isi_air = 4.']),
            step('Pilih jalur dengan if-else', 'Jika jalur_aman benar, maka jalankan atas(3). Jika salah, maka jalankan kanan(2).', map.crossing, 'route', ['route'], ['Gunakan if jalur_aman: untuk memilih arah.', 'Blok if memakai atas(3). Blok else memakai kanan(2).']),
            step('Ulangi semprot() 2 kali', 'Buat perulangan 2 kali untuk menjalankan semprot().', map.fires[1].action, null, ['water', 'fire'], ['Gunakan range(2) agar semprot() dijalankan dua kali.', 'Isi blok for hanya dengan satu aksi semprot().']),
            step('Selamatkan bekantan dengan if-else', 'Jika api_padam benar, maka selamatkan bekantan. Jika salah, maka jalankan bawah(1).', map.fires[1].action, 'rescue', ['fire', 'animal'], ['api_padam benar ketika api sudah padam.', 'Selamatkan hanya ketika hasil pemeriksaan api benar.']),
            step('Mengantar bekantan pertama', 'Bekantan mengikuti kamu. Bawa kembali ke Pos Evakuasi di pondok tengah-kiri.', map.post, null, ['animal'], ['Ikuti jembatan kembali menuju Pos Evakuasi.']),
        ],
        example: 'hujan = True\nif hujan:\n    print("Bawa payung")\nelse:\n    print("Cuaca cerah")',
        lesson: 'Boolean hanya memiliki dua nilai: True atau False. if memilih blok pertama ketika kondisi benar; else memilih blok lainnya ketika salah. Tanda : dan indentasi empat spasi menunjukkan baris yang termasuk dalam setiap cabang. Hanya cabang yang sesuai kondisi yang dijalankan.',
        effect: 'Di game, keadaan seperti jalur_aman dan api_padam diperbarui oleh dunia permainan. Periksa keadaan pada HUD sebelum memilih tindakan; bekantan baru dihitung selamat setelah sampai di pos.',
        hints: ['Perhatikan penanda merah dan tujuan submisi. Kondisi pada HUD berasal dari dunia game.', 'Bandingkan keadaan aman dan berbahaya. Gunakan if serta else agar keduanya tertangani.', 'Susun if kondisi: lalu tindakan berindentasi. Sejajarkan else: dengan if. Gunakan kamus untuk memilih tindakan.'],
    },
    2: {
        title: 'Challenge 2 - Krisis Air dan Evakuasi Kedua', texture: 'fireC3', requiredWater: 3,
        description: 'Bandingkan isi_air dengan kebutuhan_air, lalu periksa bekantan_terjebak dan api_padam secara bertingkat.',
        steps: [
            step('Menuju menara pengamatan', 'Ikuti jalan ke menara di pulau tengah-bawah. Cari bekantan kedua di pulau bawah.', map.tower, null, [], ['Ikuti jalan menuju menara di pulau bagian bawah.']),
            step('Bandingkan air dengan kebutuhan', 'Jika isi_air cukup, maka ulangi semprot() sebanyak kebutuhan_air. Jika kurang, maka jalankan kiri(1).', map.fires[2].action, 'water', ['water', 'fire'], ['Bandingkan isi_air dengan kebutuhan_air memakai >=; air yang sama banyak juga cukup.', 'Jika air cukup, maka ulangi semprot() sebanyak kebutuhan_air. Jika kurang, maka gunakan kiri(1).', 'Susun if isi_air >= kebutuhan_air: lalu for i in range(kebutuhan_air): dengan semprot() berindentasi; else: berisi kiri(1).']),
            step('Buat isi_air bernilai 5', 'Buat variabel dengan nama isi_air dengan nilai 5 di pompa.', map.evaluationPump.action, null, ['water'], ['Di pompa, beri nilai baru pada variabel isi_air agar tangki terisi penuh.', 'Ketik isi_air = 5 di PyroPad, lalu jalankan.']),
            step('Padamkan api dengan kebutuhan_air', 'Jika isi_air cukup, maka gunakan kebutuhan_air untuk mengulang semprot(). Jika kurang, maka jalankan kiri(1).', map.fires[2].action, 'water', ['water', 'fire'], ['Periksa isi_air >= kebutuhan_air sebelum menyemprot.', 'Di dalam if, gunakan for i in range(kebutuhan_air): dan satu semprot() berindentasi. Pada else, gunakan kiri(1).']),
            step('Selamatkan bekantan dengan if bersarang', 'Jika bekantan_terjebak benar, maka periksa api_padam. Jika api sudah padam, maka selamatkan bekantan.', map.fires[2].action, 'nested', ['fire', 'animal'], ['Mulai dengan if bekantan_terjebak:, lalu periksa api_padam di dalamnya.', 'Jika api masih menyala, maka gunakan kiri(1); jika bekantan_terjebak salah, maka gunakan lanjut_patroli().']),
            step('Mengantar bekantan kedua', 'Antar bekantan kedua ke Pos Evakuasi. Dua bekantan harus tercatat selamat sebelum operasi utara.', map.post, null, ['animal'], ['Bawa bekantan yang mengikuti pemain kembali ke Pos Evakuasi.']),
        ],
        example: 'stok = 4\npesanan = 3\nif stok >= pesanan:\n    print("Stok cukup")\nelse:\n    print("Stok kurang")',
        lesson: 'Operator >= berarti lebih besar atau sama dengan. Misalnya 4 >= 3 bernilai True, dan 3 >= 3 juga True. Perbandingan menghasilkan Boolean yang dibaca if. Nilai di kanan dapat berasal dari variabel, sehingga keputusan tetap sesuai saat kebutuhan berubah.',
        effect: 'Di game, bandingkan persediaan dengan kebutuhan sebelum bertindak. Kondisi dunia seperti kebutuhan_air dan bekantan_terjebak disediakan game, bukan diisi ulang oleh pemain.',
        hints: ['Periksa isi_air dan kebutuhan_air sebelum memutuskan tindakan.', 'Air yang sama banyak dengan kebutuhan harus diterima. Pisahkan pemeriksaan hewan dari pemeriksaan api.', 'Gunakan if isi_air >= kebutuhan_air: dengan for di dalamnya. Untuk satwa, tempatkan if api_padam: di dalam if bekantan_terjebak:.'],
    },
    3: {
        title: 'Challenge 3 - Habitat Terisolasi', requiredWater: 4,
        description: 'Gunakan jalur_aman, bekantan_terjebak, dan api_padam untuk memeriksa habitat secara berurutan.',
        steps: [
            step('Menuju titik pemeriksaan', 'Capai titik merah di pusat persimpangan berbentuk tanda tambah. Jalur utara dan timur tertutup kabut, tetapi pusat persimpangan tetap aman.', map.northCrossing, null, ['route'], ['Dari Pos Evakuasi, naik ke jalan mendatar lalu ikuti jembatan ke kanan menuju persimpangan berbentuk tanda tambah.']),
            step('Pilih jalur dengan if-elif-else', 'Jika jalur_atas_aman benar, maka jalankan atas(3). Jika jalur_kiri_aman benar, maka jalankan kiri(2). Jika keduanya salah, maka jalankan bawah(1).', map.northCrossing, 'routeHorizontal', ['route'], ['Gunakan if jalur_atas_aman: untuk memilih atas(3).', 'Gunakan elif jalur_kiri_aman: untuk memilih kiri(2), lalu else dengan bawah(1).']),
            step('Selamatkan bekantan dengan kondisi', 'Jika bekantan_terjebak, jalur_aman, dan api_padam benar, maka selamatkan bekantan.', map.fires[4].action, 'habitat', ['fire', 'animal', 'route'], ['Periksa bekantan_terjebak, lalu jalur_aman dan api_padam secara berurutan.', 'Jika jalur atau api salah, maka kembali ke checkpoint dengan kiri(1).']),
            step('Buat isi_air bernilai 5', 'Buat variabel dengan nama isi_air dengan nilai 5 di pompa.', map.evaluationPump.action, null, ['water'], ['Gunakan assignment pada isi_air untuk menyiapkan tangki penuh di pompa.', 'Ketik isi_air = 5 agar tersedia cukup air untuk evaluasi.']),
            step('Mencapai checkpoint evaluasi', 'Kembali ke penanda aman di sebelah habitat pulau kiri atas. Bawa tangki penuh untuk evaluasi.', map.evaluationStart, null, ['water'], ['Checkpoint aman berada satu petak di sebelah kiri habitat.']),
        ],
        example: 'punya_tiket = True\nkursi_tersedia = False\nif punya_tiket:\n    if kursi_tersedia:\n        print("Silakan masuk")\n    else:\n        print("Tunggu kursi")',
        lesson: 'Percabangan bersarang adalah if di dalam if. Syarat kedua baru diperiksa jika syarat pertama benar. Setiap tingkat menambah indentasi empat spasi. else sejajar dengan if pasangannya. Jika ada beberapa pilihan, elif memeriksa kondisi berikutnya hanya saat kondisi sebelumnya salah. Tindakan dijalankan setelah syarat yang sesuai ditemukan.',
        effect: 'Di habitat, beberapa keadaan perlu diperiksa berurutan sebelum tindakan penyelamatan aman. Jika ada syarat yang belum terpenuhi, gunakan cabang lain untuk menghindari bahaya.',
        hints: ['Mulai dari bekantan_terjebak, lalu periksa jalur_aman dan api_padam.', 'Jika jalur atau api belum aman, gunakan kiri(1) menuju checkpoint yang sama.', 'Gunakan tiga tingkat if sesuai urutan variabel. Sejajarkan setiap else dengan if pasangannya.'],
    },
    4: {
        title: 'Evaluasi - Operasi Penyelamatan Terakhir', texture: 'fireEval', requiredWater: 4,
        description: 'Gunakan satu kode dengan dua pilihan: padamkan api, lalu selamatkan bekantan.',
        steps: [
            step('Menuju habitat terakhir', 'Dekati penanda habitat di pulau kiri atas dari checkpoint aman.', map.fires[4].action, null, ['water', 'fire', 'animal', 'route']),
            step('Padamkan api lalu selamatkan bekantan', 'Jika api_padam masih False dan isi_air >= kebutuhan_air, maka semprot api. Jika api_padam True, maka selamatkan bekantan.', map.fires[4].action, 'evaluation', ['water', 'fire', 'animal']),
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
