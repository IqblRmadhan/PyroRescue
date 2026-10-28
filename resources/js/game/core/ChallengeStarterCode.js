// Kisi-kisi muncul di lokasi pengerjaan; titik-titik diisi sendiri oleh pemain.
export function getChallengeStarterCode(level, challenge, state = {}) {
    if (challenge === 4) return null;
    let code;
    let key = `${level}:${challenge}`;
    if (level === 1) {
        if (!state.atLocation) return null;
        code = challenge === 1 ? 'isi_air = ...'
            : challenge === 2 ? 'isi_air += ...'
                : 'air_pos = ...\nair_pos += ...\nisi_air = ...';
    } else if (level === 2) {
        if (state.atPump) return null;
        if (state.atFire && !state.fireOut) {
            key += ':fire';
            code = challenge === 1 ? '...()\n...()'
                : challenge === 2 ? 'for i in range(...):\n    ...()'
                    : 'jumlah_semprot = ...\nfor i in range(...):\n    ...()';
        }
    } else if (level === 3) {
        const step = state.step;
        const filling = (challenge === 1 && step === 1)
            || (challenge === 2 && step === 2) || (challenge === 3 && step === 3);
        if (!(state.atObjective || (filling && state.atPump))) return null;
        key += `:${step}`;
        if (filling) return null;
        if (challenge === 1 && step === 2) {
            code = 'if ...:\n    atas(3)\nelse:\n    kanan(2)';
        } else if (challenge === 3 && step === 1) {
            code = 'if ...:\n    atas(3)\nelif ...:\n    kiri(2)\nelse:\n    bawah(1)';
        } else if (challenge === 1 && step === 3) {
            code = 'for i in range(...):\n    ...()';
        } else if (challenge === 1 && step === 4) {
            code = 'if ...:\n    selamatkan_bekantan()\nelse:\n    bawah(1)';
        } else if (challenge === 2 && [1, 3].includes(step)) {
            code = 'if isi_air ... kebutuhan_air:\n    for i in range(...):\n        ...()\nelse:\n    kiri(1)';
        } else if (challenge === 2 && step === 4) {
            code = 'if ...:\n    if ...:\n        selamatkan_bekantan()\n    else:\n        kiri(1)\nelse:\n    lanjut_patroli()';
        } else if (challenge === 3 && step === 2) {
            code = 'if ...:\n    if ...:\n        if ...:\n            selamatkan_bekantan()\n        else:\n            kiri(1)\n    else:\n        kiri(1)\nelse:\n    lanjut_patroli()';
        }
    }
    return code ? { key, code } : null;
}
