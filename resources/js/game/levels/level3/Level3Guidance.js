import challenges from './Level3Challenges.js';
import { getChallengeStarterCode } from '../../core/ChallengeStarterCode.js';

const travel = {
    1: [
        'Operasi dimulai menuju Pos Evakuasi. Misi: ikuti jembatan menuju pondok tengah dan laporkan kedatanganmu di Pos Evakuasi.',
        'Kamu sudah tiba di Pos Evakuasi. Pos ini adalah tempat aman untuk mengantar setiap bekantan yang berhasil diselamatkan agar evakuasinya tercatat. Nanti, setelah menemukan bekantan yang perlu dievakuasi, bawa mereka kembali ke pos ini. Kebetulan persediaan airmu belum siap. Misi: pergi ke titik biru pompa air. Di sana kamu akan mengisi air.',
        'Jalur utama tertutup kabut. Misi: pergi ke persimpangan untuk membaca kondisi jalur yang berkabut.',
        'Ternyata jalur utama berkabut. Sebaiknya melewati jalur alternatif. Selanjutnya ayo padamkan api !!! Misi: pergi ke area kebakaran pertama. Padamkan api akan memakai perulangan.',
        'Api sudah ditangani. Misi: dekati bekantan pertama dan baca variabel api_padam sebelum menolongnya.',
        'Bekantan pertama sudah mengikuti kamu. Misi: antar ia kembali ke Pos Evakuasi agar penyelamatannya tercatat.',
    ],
    2: [
        'Asap terlihat dari arah selatan. Misi: pergi ke Menara Pengamatan untuk mencari sumbernya dari tempat yang lebih tinggi.',
        'Dari menara terlihat asap tebal di pulau bawah. Disitu ada titik kebakaran dan bekantan yang terjebak! Misi: pergi ke lokasi itu dan kita akan membandingkan unit air dalam tangki kita dengan kebutuhan air yang diperlukan untuk memeriksa apakah air masih cukup atau tidak.',
        'Air belum cukup untuk pemadaman. Misi: kembali ke pompa dan isi air berisi 5 unit.',
        'Persediaan sudah siap. Misi: kembali ke api kedua dan gunakan kebutuhan_air sebagai jumlah perulangan semprot().',
        'Api kedua sudah padam. Misi: dekati bekantan dan periksa variabel bekantan_terjebak serta api_padam secara bertingkat.',
        'Bekantan kedua sudah mengikuti kamu. Misi: antar bekantan ke Pos Evakuasi sebelum operasi dilanjutkan ke habitat utara.',
    ],
    3: [
        'Dua bekantan sudah aman. Misi: pergi ke titik merah di pusat persimpangan berbentuk tanda tambah.',
        'Kamu tiba di persimpangan. Jalur utara dan timur tertutup kabut. Misi: periksa jalur_atas_aman dan jalur_kiri_aman untuk memilih jalan yang dapat dilewati.',
        'Bekantan ketiga berada dekat api terakhir. Misi: pergi ke habitat dan periksa bekantan_terjebak, jalur_aman, serta api_padam.',
        'Operasi terakhir membutuhkan tangki penuh. Misi: kembali ke pompa dan isi variabel isi_air hingga 5 unit.',
        'Persediaan sudah siap. Misi: bawa tangki ke checkpoint aman di sebelah habitat untuk memulai evaluasi.',
    ],
};

const decisionAnalogies = {
    route: {
        intro: 'Bayangkan kamu sedang berdiri di persimpangan dan harus membaca satu rambu sebelum memilih jalan.',
        rows: [
            { label: 'Pertanyaan — VARIABEL BOOLEAN', text: 'Apakah jalur utama aman? Variabel jalur_aman menyimpan hasil pemeriksaan jalan dalam bentuk Boolean,yang hanya memiliki dua kemungkinan nilai yaitu True (benar) atau False (salah).', type: 'question' },
            { label: 'Jika benar (if)', text: 'Maka kode atas(3) dijalankan untuk naik 3 petak.', type: 'yes' },
            { label: 'Jika salah (else)', text: 'Maka kode kanan(2) dijalankan untuk melewati jalur alternatif.', type: 'no' },
        ],
    },
    routeHorizontal: {
        intro: 'Python memeriksa pilihan dari atas ke bawah dan berhenti pada kondisi pertama yang benar.',
        rows: [
            { label: '1. Cek jalur atas', text: 'if jalur_atas_aman menjalankan atas(3).', type: 'question' },
            { label: '2. Cek jalur kiri', text: 'Jika pilihan pertama salah, elif jalur_kiri_aman menjalankan kiri(2).', type: 'yes' },
            { label: '3. Pilihan terakhir', text: 'Jika keduanya salah, else menjalankan bawah(1).', type: 'no' },
        ],
    },
    water: {
        intro: 'Tanda >= berarti lebih besar atau sama dengan. Jumlah yang tepat sama juga dianggap cukup. Api kedua saat ini membutuhkan 3 semprotan, tetapi kode harus membaca nilai dari variabel agar tetap benar ketika kebutuhannya berubah.',
        rows: [
            { label: 'Nilai saat ini', text: 'kebutuhan_air = 3', type: 'answer' },
            { label: 'Yang ditulis di kode', text: 'range(kebutuhan_air), bukan range(2) atau range(3)', type: 'yes' },
            { label: 'Perbandingan', text: 'Apakah isi_air >= kebutuhan_air?', type: 'question' },
            { label: 'Jika benar (if)', text: 'Air cukup: kode pemadaman dijalankan.', type: 'yes' },
            { label: 'Jika salah (else)', text: 'Air kurang: kode kiri(1) dijalankan.', type: 'no' },
        ],
    },
    rescue: {
        intro: 'Bayangkan kamu berhenti di gerbang keselamatan sebelum mendekati bekantan.',
        rows: [
            { label: 'Pertanyaan', text: 'Apakah api sudah padam?', type: 'question' },
            { label: 'Jika benar (if)', text: 'Api padam: kode selamatkan_bekantan() dijalankan.', type: 'yes' },
            { label: 'Jika salah (else)', text: 'Api masih menyala: kode bawah(1) dijalankan.', type: 'no' },
        ],
    },
    nested: {
        intro: 'Pemeriksaan kedua hanya dijalankan ketika kondisi pertama benar (True).',
        rows: [
            { label: 'Pertanyaan 1', text: 'Apakah bekantan terjebak?', type: 'question' },
            { label: 'Jika benar (if)', text: 'Kode di dalam if melanjutkan pemeriksaan api_padam.', type: 'yes' },
            { label: 'Pertanyaan 2', text: 'Apakah api sudah padam?', type: 'question', depth: 1 },
            { label: 'Jika benar (if)', text: 'Api padam: kode selamatkan_bekantan() dijalankan.', type: 'yes', depth: 1 },
            { label: 'Jika salah (else)', text: 'Api menyala: kode kiri(1) dijalankan menuju jalan aman.', type: 'no', depth: 1 },
            { label: 'Jika kondisi 1 salah', text: 'Bekantan tidak terjebak: kode lanjut_patroli() dijalankan.', type: 'no' },
        ],
    },
    habitat: {
        intro: 'Periksa tiga variabel secara berurutan. Pemeriksaan berikutnya hanya dilakukan ketika hasil sebelumnya benar (True).',
        rows: [
            { label: '1. Satwa', text: 'Jika bekantan_terjebak salah, kode lanjut_patroli() dijalankan.', type: 'question' },
            { label: '2. Jalur', text: 'Jika jalur_aman salah, kode kiri(1) dijalankan menuju checkpoint.', type: 'no' },
            { label: '3. Api', text: 'Jika api_padam salah, kode kiri(1) dijalankan menuju checkpoint.', type: 'no' },
            { label: 'Jika semua benar', text: 'Kode selamatkan_bekantan() dijalankan.', type: 'yes' },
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
    title: 'Dua pilihan evaluasi',
    intro: 'Evaluasi memakai dua cabang sederhana. Jalankan kode yang sama lagi setelah api padam agar cabang if menyelamatkan bekantan.',
    rows: [
        { label: 'Jika benar (if)', text: 'Jika api_padam benar, jalankan selamatkan_bekantan().', type: 'yes' },
        { label: 'Jika belum padam (elif)', text: 'Jika isi_air >= kebutuhan_air, ulangi semprot() dengan for.', type: 'question' },
        { label: 'Setelah api padam', text: 'Jalankan kode yang sama lagi agar cabang if menyelamatkan bekantan.', type: 'yes' },
    ],
};

function getEvaluationGuidance(state) {
    const index = state.step ?? 0;
    const mission = challenges[4].steps[index];
    if (!mission) return { message: 'Evaluasi selesai. Semua tugas operasi telah diperiksa.', code: '', analogy: null };

    if (index === 1 && state.atObjective) {
        return {
            message: 'Kamu sudah berada di habitat terakhir. Periksa api_padam dan isi_air >= kebutuhan_air. Misi: jika api sudah padam, jalankan selamatkan_bekantan(). Jika api belum padam tetapi air cukup, gunakan elif dan for dengan range(kebutuhan_air) untuk menjalankan semprot(). Jalankan kode yang sama lagi setelah api padam.',
            code: '',
            analogy: evaluationAnalogy,
        };
    }

    const messages = [
        'Operasi terakhir dimulai. Misi: berangkat dari checkpoint menuju habitat untuk memulai penyelamatan terakhir.',
        `Misi: ${mission.instruction}`,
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
        || (challenge === 2 && index === 2) || (challenge === 3 && index === 3);
    const starter = getChallengeStarterCode(3, challenge, state);
    if (!state.atObjective && !starter && !(filling && state.atPump)) {
        return { message: travel[challenge][index], code: '', analogy: null };
    }
    let message = mission.instruction;
    let analogy = null;
    let topic = '';
    if (filling) {
        const target = challenge === 1 ? 4 : 5;
        const water = state.water ?? 0;
        message = `Kamu sudah berada di pompa air. Variabel isi_air menyimpan jumlah air di dalam tangki dan perlu diubah dari ${water} menjadi ${target} unit. Tanda = menyimpan nilai baru ke variabel, bukan menambahkan air ke nilai lama. Misi: ubah isi_air hingga tangki berisi ${target} unit.`;
        analogy = null;
    } else if (starter) {
        const instructions = {
            route: 'Kabut menutup jalur utama. Pilih jalan berdasarkan kondisi jalur_aman. Misi: Jika aman, gunakan if untuk menjalankan atas(3). | Jika tidak aman, gunakan else untuk menjalankan kanan(2).',
            routeHorizontal: 'Jalur atas dan kanan tertutup kabut. Pilih jalan aman dengan urutan if, elif, lalu else. Misi: Cek jalur_atas_aman dan jalankan atas(3) jika benar. | Jika salah, cek jalur_kiri_aman dan jalankan kiri(2). | Jika keduanya salah, jalankan bawah(1).',
            water: 'Api kedua membutuhkan 3 semprotan. Bandingkan persediaan dengan kebutuhan sebelum bertindak. Misi: Periksa apakah isi_air >= kebutuhan_air. | Jika cukup, ulangi semprot() sebanyak kebutuhan_air. | Jika kurang, gunakan kiri(1) untuk kembali ke jalan aman.',
            rescue: 'Bekantan hanya boleh didekati setelah api padam. Misi: Periksa kondisi api_padam. | Jika benar, jalankan selamatkan_bekantan(). | Jika salah, gunakan bawah(1) untuk menjauh.',
            nested: 'Periksa keadaan bekantan sebelum mendekatinya. Misi: Periksa bekantan_terjebak terlebih dahulu. | Jika terjebak, periksa api_padam lalu selamatkan ketika aman. | Jika api masih menyala, gunakan kiri(1). Jika bekantan tidak terjebak, jalankan lanjut_patroli().',
            habitat: 'Penyelamatan ketiga membutuhkan tiga pemeriksaan keselamatan. Misi: Periksa bekantan_terjebak, lalu jalur_aman, kemudian api_padam. | Selamatkan bekantan hanya jika ketiganya benar. | Jika jalur atau api tidak aman, gunakan kiri(1). Jika bekantan tidak terjebak, lanjutkan patroli.',
        };
        message = instructions[mission.behavior] ?? 'Kamu sudah berada di area api pertama. Untuk memadamkan api membutuhkan 2 semprotan. Misi: gunakan perulangan for i in range(jumlah semprotan), lalu jalankan semprot().';
        analogy = decisionAnalogies[mission.behavior] ?? decisionAnalogies.loop;
        topic = {
            '1:2': 'MATERI BARU · PERCABANGAN IF DAN ELSE',
            '1:4': 'KONDISI BOOLEAN API',
            '2:1': 'OPERATOR PERBANDINGAN',
            '2:4': 'PERCABANGAN BERSARANG',
            '3:1': 'PERCABANGAN IF–ELIF–ELSE',
            '3:2': 'PEMERIKSAAN KONDISI BERURUTAN',
        }[`${challenge}:${index}`] ?? '';
    }
    return { message, code: '', analogy, topic };
}
