const markerStarterCodes = {
    1: 'isi_air = ...',
    2: 'isi_air += ...',
    3: 'air_pos = ...\nair_pos += ...\nisi_air = ...',
};

export function getLevel1MarkerStarterCode({
    challengeNumber,
    hasShownStarterCode = false,
    isAtMarker = false,
}) {
    if (hasShownStarterCode || !isAtMarker) return null;
    return markerStarterCodes[challengeNumber] ?? null;
}

// Isi misi dipisahkan dari tombol dan tampilan agar mudah ditemukan dan diedit.
export default {
    1: {
        title: 'Challenge 1 - Mengambil Air',
        lessonTitle: '1. Membuat variabel',
        example: 'isi_air = 3',
        lesson: 'isi_air adalah nama variabel untuk jumlah air di tangki. Angka 3 adalah bilangan bulat. Tanda = menyimpan nilai di sebelah kanan ke variabel di sebelah kiri. Tulis isi_air = 3 di pompa agar tangki berisi 3 unit. Jika angka yang diminta terlampaui, air tidak diambil dan nilai misi berkurang. Kapasitas tangki Level 1 maksimal 5 unit.',
        effect: 'Di game: berdiri di penanda biru dekat pompa, lalu jalankan isi_air = 3. Pos 1 nanti menambahkan 2 unit sehingga totalnya 5.',
        description: 'Pergi ke pompa di tepi sungai, lalu simpan 3 unit air dalam isi_air.',
        requiredWater: 3,
        targets: [
            { key: 'location', label: 'Pergi ke pompa air' },
            { key: 'water', label: 'Ambil 3 unit air' },
        ],
        hints: [
            'Dari posisi awal, susun perintah gerak menuju pompa. Di penanda biru, isi isi_air dengan 3. Tekan Run Code untuk menjalankannya.',
        ],
        nextMessage: 'Kamu membawa 3 unit air. Pergi ke Pos 1 untuk menambah persediaan.',
    },
    2: {
        title: 'Challenge 2 - Tambah Air di Pos 1',
        lessonTitle: '2. Operator gabungan dan nilai lama',
        example: 'isi_air += 2',
        lesson: 'Saat tiba di Pos 1, isi_air sudah menyimpan 3 unit dari pompa. Operator += menambahkan angka di kanan ke nilai yang sudah ada. Jadi isi_air += 2 menghitung 3 + 2, lalu menyimpan hasil 5 ke isi_air. Variabel harus memiliki nilai lebih dulu sebelum += dipakai. Di misi ini, tambahan tepat 2 unit memenuhi kapasitas tangki 5 unit.',
        effect: 'Di game: berdiri di penanda merah Pos 1, lalu jalankan isi_air += 2. Indikator air berubah dari 3 menjadi 5 unit. Tambahan yang berbeda tidak menyelesaikan misi.',
        description: 'Bawa 3 unit air ke Pos 1. Tambah 2 unit melalui kode agar tangki berisi 5.',
        requiredWater: 5,
        targets: [{ key: 'location', label: 'Capai Pos 1 dengan 3 unit air' }, { key: 'water', label: 'Tambah 2 unit sehingga menjadi 5' }],
        hints: ['Bawa 3 unit dari pompa ke penanda merah Pos 1. Tulis isi_air += 2 agar 3 unit yang ada bertambah menjadi 5.'],
        nextMessage: 'Penjumlahan berhasil. Antar 5 unit air ke Pos 2.',
    },
    3: {
        title: 'Challenge 3 - Pasok Air ke Pos 2',
        lessonTitle: '3. Serahkan air dengan operator gabungan',
        example: 'air_pos = 0\nair_pos += isi_air\nisi_air = 0',
        lesson: 'Di Pos 2, isi_air berisi 5 unit dan air_pos adalah catatan air yang diterima pos. Baris 1 memberi air_pos nilai awal 0. Baris 2 membaca isi_air yang bernilai 5, lalu menambahkannya ke air_pos: 0 + 5 = 5. Baris 3 mengubah isi_air menjadi 0 untuk menandai tangki kosong. Operator += tidak mengosongkan isi_air secara otomatis; karena itu baris ketiga tetap diperlukan.',
        effect: 'Di game: berdiri di penanda merah Pos 2, lalu jalankan ketiga baris berurutan dalam satu Run. Pos menerima 5 unit, indikator tangki menjadi 0, dan rute ke FINISH dapat dilanjutkan.',
        description: 'Bawa 5 unit ke Pos 2. Mulai air_pos dari 0, tambahkan isi_air ke pos, lalu kosongkan tangki.',
        requiredWater: 5,
        targets: [
            { key: 'location', label: 'Pergi ke Pos 2' },
            { key: 'transfer', label: 'Tambahkan 5 unit ke air_pos dan kosongkan tangki' },
        ],
        hints: [
            'Di penanda merah Pos 2, tulis tiga baris dalam satu Run: air_pos = 0, air_pos += isi_air, lalu isi_air = 0. Urutan ini membuat pos menerima 5 unit dan tangki menjadi kosong.',
        ],
        nextMessage: 'Tiga challenge selesai. Ikuti jalan ke kanan menuju FINISH untuk evaluasi hasil misi.',
    },
    4: {
        title: 'Evaluasi - Menuju FINISH',
        lessonTitle: '4. Periksa hasil dan capai FINISH',
        example: 'kanan(1)',
        lesson: 'Nilai isi_air dan air_pos sudah diubah pada tiga challenge sebelumnya. FINISH memeriksa hasil misi yang sudah tercatat. Menulis assignment baru di sini tidak mengulang pengiriman air. Gunakan perintah gerak untuk menuju petak FINISH.',
        effect: 'Di game: ikuti jalan sampai FINISH. Nilai akhir mencerminkan aksi yang benar-benar berhasil di pompa, Pos 1, dan Pos 2.',
        description: 'Tiga challenge sudah selesai. Ikuti jalan ke petak FINISH untuk melihat nilai akhir. Tidak perlu membuat variabel air baru.',
        requiredWater: 5,
        targets: [
            { key: 'finish', label: 'Capai petak FINISH' },
        ],
        hints: ['Dari Pos 2, ikuti jalan ke kanan sampai petak FINISH.'],
    },
};
