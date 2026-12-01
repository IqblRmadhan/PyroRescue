import challenges from './Level3Challenges.js';
import { getChallengeStarterCode } from '../../core/ChallengeStarterCode.js';

const travel = {
    1: [
        'Operasi penyelamatan pertama dimulai. Teteskan perhatian pada posisi pemadam dan ikuti jembatan ke tempat aman. Misi: Pergi ke Pos Evakuasi.',
        'Pos Evakuasi adalah tempat aman untuk mencatat bekantan yang diselamatkan. Bekantan pertama membutuhkan tempat aman sebelum keadaan memburuk. Misi: Pergi ke pompa air.',
        'Kabut semakin tebal dan jalur utama belum pasti aman. Misi: Pergi ke persimpangan untuk membaca kondisi jalur.',
        'Pilih jalur yang aman menuju bekantan pertama. Misi: Pergi ke area kebakaran.',
        'Api pertama sudah ditangani. Akses menuju bekantan kini harus diperiksa sebelum mendekat. Misi: Dekati bekantan pertama.',
        'Bekantan pertama kini mengikuti kamu. Cepat tetapi hati-hati, bawa ia kembali ke tempat aman. Misi: Antar bekantan ke Pos Evakuasi.',
    ],
    2: [
        'Dua jalur sudah dilalui, tetapi asap baru terlihat dari pulau bawah. Misi: Pergi ke Menara Pengamatan.',
        'Ada api dan bekantan di pulau bawah, dan asap semakin tebal. Periksa kebutuhan air sebelum mendekat. Misi: Pergi ke lokasi kebakaran kedua.',
        'Persediaan air tidak cukup untuk menyelesaikan pemadaman kedua. Misi: Pergi ke pompa air dan isi kembali tangki.',
        'Persediaan siap. Waktu semakin penting, tetapi pertimbangkan kondisi air sebelum menyemprot. Misi: Kembali ke api kedua.',
        'Api kedua sudah padam. Bekantan dapat diselamatkan jika keadaan tetap aman. Misi: Dekati bekantan kedua.',
        'Bekantan kedua kini mengikuti kamu. Bawa ia ke Pos Evakuasi sebelum operasi selanjutnya dimulai. Misi: Antar bekantan ke Pos Evakuasi.',
    ],
    3: [
        'Dua bekantan sudah aman di Pos Evakuasi. Satu bekantan terakhir masih terisolasi. Misi: Pergi ke titik merah di persimpangan.',
        'Jalur utara dan timur tertutup kabut. Jangan memilih jalan sebelum memeriksa semua kondisi. Misi: Periksa kondisi jalur di persimpangan.',
        'Bekantan ketiga berada di habitat terakhir dan api masih membahayakan jalurnya. Misi: Pergi ke habitat.',
        'Operasi terakhir membutuhkan tangki penuh tanpa meninggalkan bekantan di belakang. Misi: Pergi ke pompa air.',
        'Persediaan siap. Kembalilah ke titik aman sebelum melaksanakan penyelamatan terakhir. Misi: Pergi ke checkpoint di sebelah habitat.',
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
    title: 'Satu kode, dua kondisi',
    intro: 'Kamu tidak perlu memeriksa jalur lagi. Jalankan kode yang sama saat api masih menyala dan setelah api padam.',
    rows: [
        { label: 'Jika api menyala', text: 'api_padam bernilai False. elif memeriksa isi_air >= kebutuhan_air, lalu for menjalankan semprot().', type: 'question' },
        { label: 'Jika api padam', text: 'api_padam bernilai True. if menjalankan selamatkan_bekantan().', type: 'yes' },
        { label: 'Yang diketik', text: 'Cukup if api_padam, elif isi_air >= kebutuhan_air, dan satu for di dalam elif. Tidak perlu if jalur_aman.', type: 'yes' },
    ],
};

function getEvaluationGuidance(state) {
    const index = state.step ?? 0;
    const mission = challenges[4].steps[index];
    if (!mission) return { message: 'Evaluasi selesai. Semua tugas operasi telah diperiksa.', code: '', analogy: null };

    if (index === 1 && state.atObjective) {
        return {
            message: 'Kode memeriksa api_padam, lalu isi_air >= kebutuhan_air. Misi: Jika api belum padam dan air cukup, maka elif menjalankan for i in range(kebutuhan_air) untuk semprot(). | Jika api sudah padam, maka jalankan kode yang sama lagi agar if menjalankan selamatkan_bekantan(). | Tidak perlu memeriksa jalur_aman lagi.',
            code: '',
            analogy: evaluationAnalogy,
        };
    }

    const messages = [
        'Misi: Pergi ke habitat terakhir.',
        `Misi: ${mission.instruction}`,
        'Misi: Antar bekantan ke Pos Evakuasi.',
        'Misi: Pergi ke FINISH.',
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
        message = `Misi: Buat variabel dengan nama isi_air dengan nilai ${target}.`;
        analogy = null;
    } else if (starter) {
        const instructions = {
            route: 'Misi: Jika jalur_aman benar, maka jalankan atas(3). | Jika jalur_aman salah, maka jalankan kanan(2).',
            routeHorizontal: 'Misi: Jika jalur_atas_aman benar, maka jalankan atas(3). | Jika jalur_kiri_aman benar, maka jalankan kiri(2). | Jika keduanya salah, maka jalankan bawah(1).',
            water: 'Misi: Jika isi_air >= kebutuhan_air, maka ulangi semprot() sebanyak kebutuhan_air. | Jika kurang, maka jalankan kiri(1).',
            rescue: 'Misi: Jika api_padam benar, maka jalankan selamatkan_bekantan(). | Jika api_padam salah, maka jalankan bawah(1).',
            nested: 'Misi: Jika bekantan_terjebak benar, maka periksa api_padam. | Jika api masih menyala, maka jalankan kiri(1). | Jika bekantan_terjebak salah, maka jalankan lanjut_patroli().',
            habitat: 'Misi: Jika bekantan_terjebak, jalur_aman, dan api_padam benar, maka selamatkan bekantan. | Jika jalur atau api tidak aman, maka jalankan kiri(1). | Jika bekantan tidak terjebak, maka lanjutkan patroli.',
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
