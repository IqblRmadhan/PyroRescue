import test from 'node:test';
import assert from 'node:assert/strict';
import { splitGuideMission, splitMissionSteps, tokenizeGuideMessage } from '../../resources/js/game/ui/GuideMessage.js';
import { getGuidePresentation } from '../../resources/js/game/core/MissionGuide.js';

test('instruction code stays inline instead of becoming separate full-width blocks', () => {
    const parts = tokenizeGuideMessage('Gunakan for dan range() untuk mengulang semprot().');
    assert.deepEqual(parts.filter(part => part.type === 'code').map(part => part.text), [
        'for', 'range()', 'semprot()',
    ]);
});

test('Pos 1 arithmetic assignment stays together as one readable code snippet', () => {
    const parts = tokenizeGuideMessage('Di Pos 1 tulis isi_air = isi_air + 2 untuk menambah air.');
    assert.deepEqual(parts.filter(part => part.type === 'code').map(part => part.text), ['isi_air = isi_air + 2']);
});

test('Pos 1 compound assignment stays together as one readable code snippet', () => {
    const parts = tokenizeGuideMessage('Di Pos 1 tulis isi_air += 2 untuk menambah air.');
    assert.deepEqual(parts.filter(part => part.type === 'code').map(part => part.text), ['isi_air += 2']);
});

test('the Level 3 water requirement value stays in one readable code snippet', () => {
    const parts = tokenizeGuideMessage('isi_air = 2, kebutuhan_air = 3.');
    assert.deepEqual(parts.filter(part => part.type === 'code').map(part => part.text), [
        'isi_air = 2',
        'kebutuhan_air = 3',
    ]);
});

test('Level 3 condition names and elif receive the same code-chip styling', () => {
    const parts = tokenizeGuideMessage(
        'Jika api_padam salah, gunakan elif isi_air >= kebutuhan_air dan range(kebutuhan_air).',
    );
    assert.deepEqual(parts.filter(part => part.type === 'code').map(part => part.text), [
        'api_padam',
        'elif',
        'isi_air >= kebutuhan_air',
        'range(kebutuhan_air)',
    ]);
});

test('mission text is separated from the dialogue explanation', () => {
    assert.deepEqual(
        splitGuideMission('semprot() menjalankan satu aksi. Misi: lakukan dua kali penyemprotan.'),
        {
            explanation: 'semprot() menjalankan satu aksi.',
            mission: 'lakukan dua kali penyemprotan.',
        },
    );
    assert.deepEqual(splitGuideMission('Pergi ke pompa.'), {
        explanation: 'Pergi ke pompa.',
        mission: '',
    });
});

test('long missions become short ordered steps', () => {
    assert.deepEqual(
        splitMissionSteps('Periksa jalur atas. | Coba jalur kiri. | Kembali ke titik aman.'),
        ['Periksa jalur atas.', 'Coba jalur kiri.', 'Kembali ke titik aman.'],
    );
});

test('Level 1 challenges receive field analogies without duplicating editor scaffolds', () => {
    const variable = getGuidePresentation({
        levelNumber: 1, challengeNumber: 1, state: { atPump: true, water: 0 },
    });
    assert.match(variable.analogy.title, /Tangki/);
    assert.equal(variable.code, '');

    const addition = getGuidePresentation({
        levelNumber: 1, challengeNumber: 2, state: { atPost1: true, water: 3 },
    });
    assert.match(addition.analogy.title, /Pertambahan/);
    assert.equal(addition.code, '');

    const delivery = getGuidePresentation({
        levelNumber: 1, challengeNumber: 3, state: { atPost2: true, water: 5 },
    });
    assert.equal(delivery.code, '');
});

test('Level 2 loop challenges explain repetition with concise help rows', () => {
    const guide = getGuidePresentation({
        levelNumber: 2,
        challengeNumber: 2,
        state: { atFire: true, water: 4, sprays: 0 },
    });

    assert.match(guide.analogy.title, /Membedah for dan range/);
    assert.deepEqual(guide.analogy.rows.map(row => row.label), [
        'Jumlah pengulangan', 'Blok perintah', 'Indentasi',
    ]);
    assert.match(guide.analogy.rows[0].text, /range\(4\).*4 kali/);
    assert.match(guide.analogy.rows[1].text, /semprot\(\).*for/);
    assert.equal(guide.code, '');
});

test('Only missions with multiple actions are split into numbered steps', () => {
    const level1 = getGuidePresentation({
        levelNumber: 1, challengeNumber: 3, state: { atPost2: true, water: 5 },
    });
    assert.equal(splitMissionSteps(splitGuideMission(level1.message).mission).length, 3);

    const level2 = getGuidePresentation({
        levelNumber: 2, challengeNumber: 2, state: { atFire: true, water: 4, sprays: 0 },
    });
    assert.equal(splitMissionSteps(splitGuideMission(level2.message).mission).length, 1);
});

test('Level 2 travel instructions do not show lesson details before the fire marker', () => {
    const guide = getGuidePresentation({
        levelNumber: 2,
        challengeNumber: 1,
        state: { atPump: true, atFire: false, water: 0, sprays: 0 },
    });

    assert.equal(guide.analogy, null);
    assert.equal(guide.code, '');
});

test('Level 2 and 3 evaluations stay concise without revealing a code scaffold', () => {
    for (const levelNumber of [1, 2, 3]) {
        const guide = getGuidePresentation({ levelNumber, challengeNumber: 4, state: {} });
        if (levelNumber >= 2) assert.equal(guide.analogy, null);
        else assert.ok(guide.analogy, 'Level 1 keeps its evaluation analogy');
        assert.equal(guide.code, '');
    }
});
