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
        example: 'jumlah_bibit = 4\nnama_pos = "Sungai"\nsuhu = 28.5\nsedang_hujan = True',
        lesson: 'Variabel adalah nama untuk menyimpan nilai. Tanda = membaca nilai di kanan dan menyimpannya pada nama di kiri. Nilainya bisa bilangan bulat, teks, bilangan desimal, atau Boolean True/False. Jika diberi nilai baru dengan =, nilai lama diganti.',
        effect: 'Di game, isi_air adalah variabel untuk jumlah air di tangki. Baca target pada checklist, lalu tentukan sendiri nilai yang perlu disimpan saat berada di pompa.',
        description: 'Pergi ke pompa di tepi sungai, lalu simpan 3 unit air dalam isi_air.',
        requiredWater: 3,
        targets: [
            { key: 'location', label: 'Pergi ke pompa air' },
            { key: 'water', label: 'Ambil 3 unit air' },
        ],
        hints: [
            'Datangi penanda biru di pompa. Variabel isi_air menyimpan banyak air di tangki; gunakan tanda = untuk memberinya nilai.',
            'Di pompa, lengkapi isi_air = ... dengan angka 3, lalu tekan Run Code. Jika belum sampai, gunakan perintah gerak terlebih dahulu.',
        ],
        nextMessage: 'Kamu membawa 3 unit air. Pergi ke Pos 1 untuk menambah persediaan.',
    },
    2: {
        title: 'Challenge 2 - Tambah Air di Pos 1',
        lessonTitle: '2. Operator gabungan dan nilai lama',
        example: 'jumlah_bibit = 4\njumlah_bibit += 1',
        lesson: 'Operator mengolah nilai. +, -, *, dan / dipakai untuk berhitung. Tanda = menyimpan atau mengganti nilai, sedangkan += menambah nilai lama dan menyimpan hasilnya kembali. Pada contoh, jumlah_bibit berubah dari 4 menjadi 5. Variabel harus punya nilai awal sebelum memakai +=.',
        effect: 'Di Pos 1, nilai isi_air sudah ada dari pompa. Gunakan operator penambahan untuk memperbarui nilai tersebut sesuai target pada checklist, lalu perhatikan perubahan air di HUD.',
        description: 'Bawa 3 unit air ke Pos 1. Tambah 2 unit melalui kode agar tangki berisi 5.',
        requiredWater: 5,
        targets: [{ key: 'location', label: 'Capai Pos 1 dengan 3 unit air' }, { key: 'water', label: 'Tambah 2 unit sehingga menjadi 5' }],
        hints: [
            'Bawa 3 unit dari pompa ke Pos 1. Operator += menambah nilai lama isi_air tanpa menggantinya dari awal.',
            'Di penanda merah Pos 1, gunakan isi_air += 2 agar nilai 3 menjadi 5.',
        ],
        nextMessage: 'Penjumlahan berhasil. Antar 5 unit air ke Pos 2.',
    },
    3: {
        title: 'Challenge 3 - Pasok Air ke Pos 2',
        lessonTitle: '3. Serahkan air dengan operator gabungan',
        example: 'poin = 0\nbonus = 2\npoin += bonus',
        lesson: 'Kita dapat memakai nilai dari variabel lain di sebelah kanan +=. Pada contoh, poin menjadi 2, tetapi bonus tetap 2. Membaca atau menambahkan nilai suatu variabel tidak otomatis mengosongkan variabel asal. Jika ingin mengubahnya, beri nilai baru dengan =.',
        effect: 'Di Pos 2, siapkan nilai awal catatan pos sebelum menambahkan air dari tangki. Setelah penambahan, pikirkan variabel mana yang perlu berubah agar tangki tercatat kosong.',
        description: 'Bawa 5 unit ke Pos 2. Mulai air_pos dari 0, tambahkan isi_air ke pos, lalu kosongkan tangki.',
        requiredWater: 5,
        targets: [
            { key: 'location', label: 'Pergi ke Pos 2' },
            { key: 'transfer', label: 'Tambahkan 5 unit ke air_pos dan kosongkan tangki' },
        ],
        hints: [
            'Bawa 5 unit ke Pos 2. Siapkan nilai awal air_pos sebelum memakai +=; menambah air_pos tidak otomatis mengosongkan isi_air.',
            'Di Pos 2, jalankan tiga baris berurutan: air_pos = 0, air_pos += isi_air, lalu isi_air = 0.',
        ],
        nextMessage: 'Tiga challenge selesai. Ikuti jalan ke kanan menuju FINISH untuk menyelesaikan level.',
    },
    4: {
        title: 'FINISH - Akhiri Misi',
        lessonTitle: '4. Selesaikan level di FINISH',
        example: 'poin = 2\npoin += 1',
        lesson: 'Pada contoh, poin menyimpan hasil terbaru setelah operator += dijalankan. Begitu juga di game, perubahan nilai dari challenge sebelumnya tetap tercatat. Menulis assignment baru di FINISH tidak mengulang pengiriman air. Gunakan perintah gerak untuk mencapainya.',
        effect: 'Level 1 tidak memiliki evaluasi. Gunakan perintah gerak menuju FINISH setelah ketiga challenge selesai.',
        description: 'Tiga challenge sudah selesai. Ikuti jalan ke petak FINISH untuk melihat nilai akhir. Tidak perlu membuat variabel air baru.',
        requiredWater: 5,
        targets: [
            { key: 'finish', label: 'Capai petak FINISH' },
        ],
        hints: ['Air sudah diserahkan ke Pos 2. Gunakan perintah gerak menuju FINISH di sebelah kanan; tidak perlu mengisi variabel air lagi.'],
    },
};
