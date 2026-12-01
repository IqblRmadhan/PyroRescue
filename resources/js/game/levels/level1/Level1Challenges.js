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
        description: 'Pergi ke pompa, lalu buat variabel dengan nama isi_air dengan nilai 3.',
        requiredWater: 3,
        targets: [
            { key: 'location', label: 'Pergi ke pompa air' },
            { key: 'water', label: 'Buat variabel dengan nama isi_air dengan nilai 3' },
        ],
        hints: [
            'Datangi penanda biru di pompa. Variabel isi_air menyimpan banyak air di tangki; gunakan tanda = untuk memberinya nilai.',
            'Di pompa, lengkapi isi_air = ... dengan angka 3, lalu tekan Run Code. Jika belum sampai, gunakan perintah gerak terlebih dahulu.',
        ],
        nextMessage: 'Asap semakin tebal. Kamu membawa 3 unit air untuk menahan penyebaran api. Pergi ke Pos 1 dan tambahkan persediaan sebelum jalur berikutnya tertutup.',
    },
    2: {
        title: 'Challenge 2 - Tambah Air di Pos 1',
        lessonTitle: '2. Operator gabungan dan nilai lama',
        example: 'jumlah_bibit = 4\njumlah_bibit += 1',
        lesson: 'Operator mengolah nilai. +, -, *, dan / dipakai untuk berhitung. Tanda = menyimpan atau mengganti nilai, sedangkan += menambah nilai lama dan menyimpan hasilnya kembali. Pada contoh, jumlah_bibit berubah dari 4 menjadi 5. Variabel harus punya nilai awal sebelum memakai +=.',
        effect: 'Di Pos 1, nilai isi_air sudah ada dari pompa. Gunakan operator penambahan untuk memperbarui nilai tersebut sesuai target pada checklist, lalu perhatikan perubahan air di HUD.',
        description: 'Pergi ke Pos 1, lalu tambahkan nilai isi_air sebanyak 2.',
        requiredWater: 5,
        targets: [{ key: 'location', label: 'Pergi ke Pos 1' }, { key: 'water', label: 'Tambahkan nilai isi_air sebanyak 2' }],
        hints: [
            'Bawa 3 unit dari pompa ke Pos 1. Operator += menambah nilai lama isi_air tanpa menggantinya dari awal.',
            'Di penanda merah Pos 1, gunakan isi_air += 2 agar nilai 3 menjadi 5.',
        ],
        nextMessage: 'Tangki sudah terisi 5 unit, saatnya mempertahankan jalur evakuasi. Bawa seluruh air ke Pos 2 sebelum asap mencapai titik itu.',
    },
    3: {
        title: 'Challenge 3 - Pasok Air ke Pos 2',
        lessonTitle: '3. Serahkan air dengan operator gabungan',
        example: 'poin = 0\nbonus = 2\npoin += bonus',
        lesson: 'Kita dapat memakai nilai dari variabel lain di sebelah kanan +=. Pada contoh, poin menjadi 2, tetapi bonus tetap 2. Membaca atau menambahkan nilai suatu variabel tidak otomatis mengosongkan variabel asal. Jika ingin mengubahnya, beri nilai baru dengan =.',
        effect: 'Di Pos 2, buat variabel air_pos untuk menyimpan jumlah air yang diterima pos. Beri nilai awal 0, simpan air dari tangki ke variabel itu, lalu kosongkan tangki.',
        description: 'Pergi ke Pos 2. Buat variabel dengan nama air_pos dengan nilai 0, simpan isi_air ke air_pos, lalu kosongkan isi_air.',
        requiredWater: 5,
        targets: [
            { key: 'location', label: 'Pergi ke Pos 2' },
            { key: 'transfer', label: 'Simpan isi_air ke air_pos, lalu kosongkan isi_air' },
        ],
        hints: [
            'Bawa 5 unit ke Pos 2. Buat variabel air_pos untuk menyimpan air yang diterima Pos 2; mulai dari 0 sebelum memakai +=. Menambah air_pos tidak otomatis mengosongkan isi_air.',
            'Di Pos 2, jalankan tiga baris berurutan: air_pos = 0, air_pos += isi_air, lalu isi_air = 0.',
        ],
        nextMessage: 'Air sudah diterima dengan aman dan jalur pertama kembali terkendali. Tiga challenge telah selesai. Ikuti jalan ke kanan menuju FINISH untuk mengakhiri operasi.',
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
