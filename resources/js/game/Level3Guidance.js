import challenges from './Level3Challenges.js';
import { getChallengeStarterCode } from './ChallengeStarterCode.js';

const travel = {
    1: [
        'Operasi dimulai dari jalur barat. Misi: ikuti jembatan menuju pondok tengah-kiri dan laporkan kedatanganmu di Pos Evakuasi.',
        'Persediaan air belum siap. Misi: pergi ke titik biru pompa; di sana kamu akan mengisi variabel isi_air.',
        'Jalur utama tertutup kabut. Misi: pergi ke persimpangan untuk membaca kondisi pada variabel jalur_aman.',
        'Jalur alternatif berhasil dilewati. Misi: pergi ke api pertama; pemadaman akan memakai perulangan dengan variabel i.',
        'Api sudah ditangani. Misi: dekati bekantan pertama dan baca variabel api_padam sebelum menolongnya.',
        'Bekantan pertama sudah mengikuti kamu. Misi: antar ia kembali ke Pos Evakuasi agar penyelamatannya tercatat.',
    ],
    2: [
        'Asap terlihat dari arah selatan. Misi: pergi ke Menara Pengamatan untuk mencari sumbernya dari tempat yang lebih tinggi.',
        'Dari menara terlihat asap tebal di pulau bawah—ada kebakaran dan bekantan yang terjebak! Misi: pergi ke lokasi itu dan bandingkan variabel isi_air dengan kebutuhan_air untuk memeriksa apakah air masih cukup.',
        'Air belum cukup untuk pemadaman. Misi: kembali ke pompa dan isi variabel isi_air hingga tangki berisi 5 unit.',
        'Persediaan sudah siap. Misi: kembali ke api kedua dan gunakan kebutuhan_air sebagai jumlah perulangan semprot().',
        'Api kedua sudah padam. Misi: dekati bekantan dan periksa variabel hewan_terjebak serta api_padam secara bertingkat.',
        'Bekantan kedua sudah mengikuti kamu. Misi: antar ia ke Pos Evakuasi sebelum operasi dilanjutkan ke habitat utara.',
    ],
    3: [
        'Dua bekantan sudah aman. Misi: pergi ke persimpangan jembatan tengah untuk memeriksa akses menuju habitat terakhir.',
        'Kamu tiba di jalan mendatar. Misi: pergi ke penanda pemeriksaan untuk membaca nilai variabel jalur_aman.',
        'Pemeriksaan jalur selesai. Misi: capai penanda di kanan, lalu ikuti jalan menuju habitat di pulau kiri atas.',
        'Bekantan ketiga berada dekat api terakhir. Misi: pergi ke habitat dan periksa hewan_terjebak, jalur_aman, serta api_padam.',
        'Operasi terakhir membutuhkan tangki penuh. Misi: kembali ke pompa dan isi variabel isi_air hingga 5 unit.',
        'Persediaan sudah siap. Misi: bawa tangki ke checkpoint aman di sebelah habitat untuk memulai evaluasi.',
    ],
};

const decisionAnalogies = {
    route: {
        intro: 'Bayangkan kamu sedang berdiri di persimpangan dan harus membaca satu rambu sebelum memilih jalan.',
        rows: [
            { label: 'Pertanyaan', text: 'Apakah jalur utama aman?', type: 'question' },
            { label: 'Jika True (if)', text: 'Naik 3 petak dengan atas(3).', type: 'yes' },
            { label: 'Jika False (else)', text: 'Ke kanan 2 petak.', type: 'no' },
        ],
    },
    routeHorizontal: {
        intro: 'Jalan pada peta membentang ke kiri dan kanan. Periksa jalur_aman sebelum bergerak.',
        rows: [
            { label: 'Pertanyaan', text: 'Apakah jalur_aman bernilai True?', type: 'question' },
            { label: 'Jika True (if)', text: 'Ke kanan 2 petak menuju penanda.', type: 'yes' },
            { label: 'Jika False (else)', text: 'Ke kiri 2 petak untuk kembali.', type: 'no' },
        ],
    },
    water: {
        intro: 'Tanda >= berarti lebih besar atau sama dengan. Jadi jumlah yang tepat sama juga dianggap cukup.',
        rows: [
            { label: 'Perbandingan', text: 'Apakah isi_air >= kebutuhan_air?', type: 'question' },
            { label: 'Jika True (if)', text: 'Air cukup: semprot sesuai kebutuhan.', type: 'yes' },
            { label: 'Jika False (else)', text: 'Air kurang: turun 1 petak dengan bawah(1).', type: 'no' },
        ],
    },
    rescue: {
        intro: 'Bayangkan kamu berhenti di gerbang keselamatan sebelum mendekati bekantan.',
        rows: [
            { label: 'Pertanyaan', text: 'Apakah api sudah padam?', type: 'question' },
            { label: 'Jika True (if)', text: 'Api padam: selamatkan bekantan.', type: 'yes' },
            { label: 'Jika False (else)', text: 'Api masih menyala: gunakan bawah(1).', type: 'no' },
        ],
    },
    nested: {
        intro: 'Pemeriksaan kedua hanya dijalankan ketika kondisi pertama bernilai True.',
        rows: [
            { label: 'Pertanyaan 1', text: 'Apakah bekantan terjebak?', type: 'question' },
            { label: 'Jika True', text: 'Lanjut periksa api_padam.', type: 'yes' },
            { label: 'Pertanyaan 2', text: 'Apakah api sudah padam?', type: 'question', depth: 1 },
            { label: 'Jika True (if)', text: 'Api padam: selamatkan bekantan.', type: 'yes', depth: 1 },
            { label: 'Jika False (else)', text: 'Api menyala: gunakan bawah(1).', type: 'no', depth: 1 },
            { label: 'Jika kondisi 1 False', text: 'Bekantan tidak terjebak: lanjutkan patroli.', type: 'no' },
        ],
    },
    habitat: {
        intro: 'Periksa tiga variabel secara berurutan. Pemeriksaan berikutnya hanya dilakukan ketika hasil sebelumnya True.',
        rows: [
            { label: '1. Satwa', text: 'hewan_terjebak False: lanjut_patroli().', type: 'question' },
            { label: '2. Jalur', text: 'jalur_aman False: kiri(1) ke checkpoint.', type: 'no' },
            { label: '3. Api', text: 'api_padam False: kiri(1) ke checkpoint.', type: 'no' },
            { label: 'Semua True', text: 'Gunakan selamatkan_bekantan().', type: 'yes' },
        ],
    },
    loop: {
        intro: 'Bayangkan perulangan seperti petugas yang membunyikan bel dengan aturan yang sama beberapa kali.',
        rows: [
            { label: 'Berapa kali?', text: '2 kali.', type: 'question' },
            { label: 'Apa yang diulang?', text: 'Perintah semprot.', type: 'yes' },
        ],
    },
};

const evaluationAnalogy = {
    title: 'Urutan pemeriksaan evaluasi',
    intro: 'Evaluasi menggabungkan keputusan yang sudah dipelajari. Periksa satu keadaan, lalu lanjut ke pemeriksaan berikutnya hanya jika keadaan tersebut aman.',
    rows: [
        { label: '1. Jalur', text: 'Jika jalur_aman False, kembali kiri 1 petak. Jika True, lanjut periksa satwa.', type: 'question' },
        { label: '2. Satwa', text: 'Jika hewan_terjebak False, lanjutkan patroli. Jika True, lanjut periksa api.', type: 'question' },
        { label: '3. Api', text: 'Jika api_padam True, bekantan boleh diselamatkan. Jika False, periksa persediaan air.', type: 'question' },
        { label: '4. Air', text: 'Bandingkan isi_air >= kebutuhan_air. Air yang sama dengan kebutuhan tetap dianggap cukup.', type: 'question' },
        { label: '5. Pemadaman', text: 'Jika air cukup, ulangi semprot() sebanyak kebutuhan_air, periksa api lagi, lalu selamatkan bekantan.', type: 'yes' },
        { label: 'Jika belum aman', text: 'Jika air kurang atau api belum padam, kembali kiri 1 petak ke checkpoint.', type: 'no' },
    ],
};

function getEvaluationGuidance(state) {
    const index = state.step ?? 0;
    const mission = challenges[4].steps[index];
    if (!mission) return { message: 'Evaluasi selesai. Semua tugas operasi telah diperiksa.', code: '', analogy: null };

    if (index === 1 && state.atObjective) {
        return {
            message: 'Kamu sudah berada di habitat terakhir. Gunakan lima variabel keadaan: jalur_aman, hewan_terjebak, api_padam, isi_air, dan kebutuhan_air. Arti setiap variabel diringkas pada catatan lapangan. Misi: periksa akses, satwa, dan api secara berurutan. Jika api masih menyala, pastikan isi_air >= kebutuhan_air, padamkan dengan perulangan, periksa api kembali, lalu selamatkan bekantan. Gunakan kiri(1) jika operasi belum aman.',
            code: '',
            analogy: evaluationAnalogy,
        };
    }

    const messages = [
        'Operasi terakhir dimulai. Berangkat dari checkpoint menuju habitat; di sana kamu akan menggabungkan jalur_aman, hewan_terjebak, api_padam, isi_air, dan kebutuhan_air dalam satu program.',
        mission.instruction,
        'Bekantan ketiga sudah mengikuti kamu. Misi: bawa bekantan kembali melalui jembatan menuju Pos Evakuasi agar penyelamatannya tercatat.',
        'Seluruh api dan bekantan sudah ditangani. Misi: ikuti jembatan utama ke kanan sampai petak FINISH untuk menutup operasi.',
    ];
    return { message: messages[index], code: '', analogy: null };
}

export function getLevel3Guidance(challenge, state = {}) {
    if (challenge === 4) return getEvaluationGuidance(state);
    const index = state.step ?? 0;
    const mission = challenges[challenge].steps[index];
    if (!mission) return { message: 'Challenge selesai. Bersiap untuk operasi berikutnya.', code: '', analogy: null };
    const filling = (challenge === 1 && index === 1)
        || (challenge === 2 && index === 2) || (challenge === 3 && index === 4);
    const starter = getChallengeStarterCode(3, challenge, state);
    if (!state.atObjective && !starter && !(filling && state.atPump)) {
        return { message: travel[challenge][index], code: '', analogy: null };
    }
    let message = mission.instruction;
    let analogy = null;
    if (filling) {
        const target = challenge === 1 ? 4 : 5;
        const water = state.water ?? 0;
        message = `Kamu sudah berada di pompa air. Variabel isi_air menyimpan jumlah air di dalam tangki dan perlu diubah dari ${water} menjadi ${target} unit. Tanda = menyimpan nilai baru ke variabel, bukan menambahkan air ke nilai lama. Misi: ubah isi_air hingga tangki berisi ${target} unit dengan mengetik sendiri kode pada PyroPad.`;
        analogy = null;
    } else if (starter) {
        const instructions = {
            route: 'Wah, ada kabut tebal yang menutup jalur utama! Kita harus memeriksa keadaan jalan sebelum bergerak. Variabel jalur_aman berasal dari kondisi jalan di dalam game: True berarti jalur utama aman, sedangkan False berarti jalur tersebut tidak dapat dilewati. Misi: gunakan jalur_aman dengan if dan else. Jalankan atas(3) ketika True atau kanan(2) melalui jalur alternatif ketika False.',
            routeHorizontal: 'Kamu sudah di jalan mendatar. Variabel jalur_aman menyimpan hasil pemeriksaan jalan: True berarti jalan di kanan dapat dilewati, sedangkan False berarti kembali ke tempat aman. Misi: gunakan if dan else untuk menjalankan kanan(2) ketika True atau kiri(2) ketika False.',
            water: 'Kamu sudah di api kedua. Variabel isi_air menyimpan jumlah air di tangki, sedangkan kebutuhan_air menyimpan jumlah semprotan yang masih diperlukan. Operator >= berarti “lebih besar atau sama dengan”, sehingga jumlah yang tepat sama tetap dianggap cukup. Misi: jika isi_air >= kebutuhan_air, ulangi semprot() sebanyak kebutuhan_air. Jika False, gunakan bawah(1) menuju petak aman.',
            rescue: 'Kamu sudah dekat bekantan pertama. Variabel api_padam berasal dari keadaan api: True berarti api sudah padam dan penyelamatan aman, sedangkan False berarti api masih berbahaya. Misi: jalankan selamatkan_bekantan() pada blok if ketika api_padam True. Pada blok else, gunakan bawah(1) untuk menjauh satu petak.',
            nested: 'Kamu sudah dekat bekantan kedua. Variabel hewan_terjebak menjawab apakah satwa perlu ditolong, sedangkan api_padam menunjukkan apakah lokasi sudah aman. Misi: periksa hewan_terjebak terlebih dahulu. Jika True, periksa api_padam di dalamnya; selamatkan ketika keduanya True atau gunakan bawah(1) ketika api masih menyala. Jika hewan_terjebak False, gunakan lanjut_patroli().',
            habitat: 'Kamu sudah dekat bekantan ketiga. Tiga variabel harus diperiksa berurutan: hewan_terjebak menunjukkan kebutuhan pertolongan, jalur_aman menunjukkan akses, dan api_padam menunjukkan keamanan habitat. Misi: selamatkan hanya jika ketiganya True. Gunakan kiri(1) jika jalur atau api False, dan lanjut_patroli() jika hewan_terjebak False.',
        };
        message = instructions[mission.behavior] ?? 'Kamu sudah berada di api pertama. Api membutuhkan 2 semprotan, tetapi perintah yang sama tidak perlu ditulis dua kali. Variabel i menghitung setiap putaran yang dihasilkan range(2). Misi: gunakan for i in range(2), lalu jalankan semprot() satu kali di dalam blok perulangan.';
        analogy = decisionAnalogies[mission.behavior] ?? decisionAnalogies.loop;
    }
    return { message, code: '', analogy };
}
