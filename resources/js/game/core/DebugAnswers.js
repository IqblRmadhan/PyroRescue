// Jawaban contoh untuk mengisi PyroPad admin pada titik misi aktif.
export function getDebugAnswer(level, challenge, state = {}) {
    if (level === 1) {
        if (challenge === 4) return 'kanan(15)';
        if (![state.atPump, state.atPost1, state.atPost2][challenge - 1]) return null;
        return {
            1: 'isi_air = 3',
            2: 'isi_air += 2',
            3: 'air_pos = 0\nair_pos += isi_air\nisi_air = 0',
        }[challenge] ?? null;
    }

    if (level === 2) {
        if (state.atPump && (state.water ?? 0) < (challenge === 1 ? 6 : challenge === 3 ? 3 : challenge === 4 ? 5 : 0)) {
            return `isi_air = ${challenge === 1 ? 6 : challenge === 3 ? 3 : 5}`;
        }
        if (!state.atFire || state.fireOut) return null;
        return {
            1: 'semprot()\nsemprot()',
            2: 'for i in range(4):\n    semprot()',
            3: 'jumlah_semprot = 3\nfor i in range(jumlah_semprot):\n    semprot()',
            4: 'jumlah_semprot = 5\nfor i in range(jumlah_semprot):\n    semprot()',
        }[challenge] ?? null;
    }

    if (level !== 3 || !(state.atObjective || state.atPump)) return null;
    const step = state.step;
    const answers = {
        1: {
            1: 'isi_air = 4',
            2: 'if jalur_aman:\n    atas(3)\nelse:\n    kanan(2)',
            3: 'for i in range(2):\n    semprot()',
            4: 'if api_padam:\n    selamatkan_bekantan()\nelse:\n    bawah(1)',
        },
        2: {
            1: 'if isi_air >= kebutuhan_air:\n    for i in range(kebutuhan_air):\n        semprot()\nelse:\n    kiri(1)',
            2: 'isi_air = 5',
            3: 'if isi_air >= kebutuhan_air:\n    for i in range(kebutuhan_air):\n        semprot()\nelse:\n    kiri(1)',
            4: 'if bekantan_terjebak:\n    if api_padam:\n        selamatkan_bekantan()\n    else:\n        kiri(1)\nelse:\n    lanjut_patroli()',
        },
        3: {
            1: 'if jalur_atas_aman:\n    atas(3)\nelif jalur_kiri_aman:\n    kiri(2)\nelse:\n    bawah(1)',
            2: 'if bekantan_terjebak:\n    if jalur_aman:\n        if api_padam:\n            selamatkan_bekantan()\n        else:\n            kiri(1)\n    else:\n        kiri(1)\nelse:\n    lanjut_patroli()',
            3: 'isi_air = 5',
        },
        4: {
            1: 'if api_padam:\n    selamatkan_bekantan()\nelif isi_air >= kebutuhan_air:\n    if jalur_aman:\n        for i in range(kebutuhan_air):\n            semprot()\n    else:\n        for i in range(kebutuhan_air):\n            semprot()',
        },
    };
    return answers[challenge]?.[step] ?? null;
}
