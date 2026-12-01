import test from 'node:test';
import assert from 'node:assert/strict';
import {
    getChallengeBridge,
    getGuideInstruction,
    canOpenMissionCheck,
    explainExecutedCommands,
    GuideDialogue,
} from '../../resources/js/game/core/MissionGuide.js';

test('mission check becomes active only at interaction points on every level', () => {
    assert.equal(canOpenMissionCheck(3, { atObjective: false }), false);
    assert.equal(canOpenMissionCheck(3, { atObjective: true }), true);
    assert.equal(canOpenMissionCheck(2, {}), false);
    assert.equal(canOpenMissionCheck(2, { atPump: true }), true);
    assert.equal(canOpenMissionCheck(2, { atFire: true }), true);
    assert.equal(canOpenMissionCheck(2, { atFinish: true }), true);
    assert.equal(canOpenMissionCheck(1, {}), false);
    assert.equal(canOpenMissionCheck(1, { atPump: true }), true);
    assert.equal(canOpenMissionCheck(1, { atPost1: true }), true);
    assert.equal(canOpenMissionCheck(1, { atPost2: true }), true);
    assert.equal(canOpenMissionCheck(1, { atFinish: true }), true);
});

test('challenge conversations connect the previous technique to the next concept', () => {
    for (const levelNumber of [1, 2, 3]) {
        for (const challengeNumber of [1, 2, 3]) {
            if (levelNumber >= 2) assert.equal(getChallengeBridge(levelNumber, challengeNumber), null);
            else assert.ok(getChallengeBridge(levelNumber, challengeNumber));
        }
        assert.equal(getChallengeBridge(levelNumber, 4), null);
    }
});

test('Level 1 guidance follows the current location and delivered water', () => {
    const instruction = (challengeNumber, state) => getGuideInstruction({ levelNumber: 1, challengeNumber, state });
    assert.match(instruction(1, {}), /Pergi ke pompa/);
    assert.match(instruction(1, { atPump: true }), /Buat variabel dengan nama isi_air dengan nilai 3/);
    assert.match(instruction(1, { atPump: true }), /Misi:/);
    assert.match(instruction(2, { water: 3 }), /Pergi ke Pos 1/);
    assert.match(instruction(2, { water: 3, atPost1: true }), /isi_air \+= 2/);
    assert.doesNotMatch(instruction(2, { water: 3, atPost1: true }), /setara|isi_air = isi_air \+ 2/);
    assert.match(instruction(2, { water: 3, atPost1: true }), /Misi:/);
    assert.match(instruction(2, { water: 5, atPost1: true }), /Pergi ke Pos 2/);
    assert.match(instruction(3, { water: 5 }), /Pergi ke Pos 2/);
    assert.match(instruction(3, { water: 5, atPost2: true }), /air_pos.*nilai 0.*Tambahkan isi_air.*Kosongkan isi_air/i);
    assert.match(instruction(3, { water: 5, atPost2: true }), /Misi:/);
    assert.match(instruction(3, { water: 5, atPost2: true }), /variabel dengan nama air_pos/i);
    assert.doesNotMatch(instruction(3, { water: 5, atPost2: true }), /catatan/i);
    assert.match(instruction(3, { water: 0, postWater: 5, hasDeliveredWater: true }), /FINISH/);
    // Visiting a marker earlier must not imply the player is still there.
    assert.match(instruction(2, { water: 3, atPost1: false }), /Pergi ke Pos 1/);
});

test('Level 2 guides pumping, approaching fires, and the remaining sprays', () => {
    const instruction = (challengeNumber, state) => getGuideInstruction({ levelNumber: 2, challengeNumber, state });
    assert.match(instruction(1, { water: 0 }), /pompa/);
    assert.match(instruction(1, { water: 0, atPump: true }), /Buat variabel dengan nama isi_air dengan nilai 6/);
    assert.match(instruction(1, { water: 6 }), /titik api/);
    assert.match(instruction(1, { water: 5, sprays: 1, atFire: true }), /semprot\(\) satu kali/);
    assert.doesNotMatch(instruction(1, { water: 5, sprays: 1, atFire: true }), /pompa/);
    assert.match(instruction(2, { water: 4, atFire: true }), /4 kali/);
    assert.match(instruction(2, { water: 2, sprays: 2, atFire: true }), /perulangan 2 kali/);
    assert.doesNotMatch(instruction(2, { water: 2, sprays: 2, atFire: true }), /4 kali/);
    assert.match(instruction(2, { water: 0, sprays: 0 }), /pompa/);
    assert.match(instruction(3, { water: 3, atFire: true }), /jumlah_semprot/);
    assert.match(instruction(3, { water: 2, sprays: 1, atFire: true }), /nilai 2/);
    assert.doesNotMatch(instruction(3, { water: 2, sprays: 1, atFire: true }), /pompa/);
    assert.match(instruction(3, { water: 0 }), /pompa/);
    assert.match(instruction(3, { water: 0, atPump: true }), /nilai 3/);
    assert.match(instruction(3, { water: 0, sprays: 1, atPump: true }), /nilai 2/);
    for (const challengeNumber of [1, 2, 3]) {
        assert.match(instruction(challengeNumber, { water: 6, atFire: true }), /Misi:/);
    }
});

test('evaluation dialogue gives objectives without code answers or teaching feedback', () => {
    for (const state of [{}, { atPump: true }, { water: 5 }, { water: 5, atFire: true }, { fireOut: true }]) {
        const message = getGuideInstruction({ levelNumber: 2, challengeNumber: 4, state });
        assert.doesNotMatch(message, /isi_air|jumlah_semprot|range\(|semprot\(/);
    }
    assert.match(getGuideInstruction({ levelNumber: 2, challengeNumber: 4, state: { fireOut: true } }), /FINISH/);
    assert.deepEqual(explainExecutedCommands({ levelNumber: 2, challengeNumber: 4, commands: [{ type: 'spray' }] }), []);
});

test('completed movement does not create popup feedback', () => {
    const messages = explainExecutedCommands({
        levelNumber: 1, challengeNumber: 1, initialWater: 0,
        code: 'atas(3)\nisi_air = 3',
        commands: [{ type: 'move', direction: 'north' }, { type: 'move', direction: 'north' }],
    });
    assert.deepEqual(messages, []);
});

test('addition and transfer explain value changes in source order', () => {
    const messages = explainExecutedCommands({
        levelNumber: 1, challengeNumber: 2, initialWater: 3,
        commands: [{ type: 'addWater', amount: 2 }],
    });
    assert.match(messages[0], /isi_air = isi_air \+ 2/);
    assert.match(messages[0], /3 \+ 2 = 5/);
    const transfer = explainExecutedCommands({
        levelNumber: 1, challengeNumber: 3, initialWater: 5,
        commands: [{ type: 'transferWater' }, { type: 'clearWater' }],
    });
    assert.match(transfer[0], /menyalin nilai 5/);
    assert.match(transfer[0], /isi_air masih 5/);
    assert.match(transfer[1], /isi_air = 0/);
});

test('compound assignment feedback names the submitted operator and resulting value', () => {
    const messages = explainExecutedCommands({
        levelNumber: 1, challengeNumber: 2, initialWater: 3,
        code: 'isi_air += 2',
        commands: [{ type: 'addWater', amount: 2 }],
    });
    assert.match(messages[0], /isi_air \+= 2/);
    assert.match(messages[0], /3 \+ 2 = 5/);
});

test('post accumulation feedback distinguishes initialization from addition', () => {
    const messages = explainExecutedCommands({
        levelNumber: 1, challengeNumber: 3, initialWater: 5,
        code: 'air_pos = 0\nair_pos += isi_air\nisi_air = 0',
        commands: [
            { type: 'initializePostWater' },
            { type: 'addPostWater' },
            { type: 'clearWater' },
        ],
    });
    assert.match(messages[0], /air_pos = 0/);
    assert.match(messages[1], /air_pos \+= isi_air/);
    assert.match(messages[1], /0.*5/);
    assert.match(messages[2], /isi_air = 0/);
});

test('loop feedback uses the submitted code and actual executed spray count', () => {
    const messages = explainExecutedCommands({
        levelNumber: 2, challengeNumber: 3, initialWater: 3,
        code: 'jumlah_semprot = 3\nfor i in range(jumlah_semprot):\n    semprot()',
        commands: [{ type: 'spray' }, { type: 'spray' }],
    });
    assert.match(messages[0], /jumlah_semprot/);
    assert.match(messages[0], /2 semprotan berhasil/);
    assert.match(messages[0], /3 menjadi 1/);
});

test('branch feedback explains boolean meaning and the selected block', () => {
    const messages = explainExecutedCommands({
        levelNumber: 3, challengeNumber: 3,
        commands: [
            { type: 'branch', condition: 'jalur_aman', result: true, leftValue: true },
            { type: 'branch', condition: 'api_padam', result: false, leftValue: false },
        ],
    });
    assert.equal(messages.length, 1);
    assert.match(messages[0], /jalur_aman.*True.*jalur.*aman.*blok if/i);
    assert.match(messages[0], /api_padam.*False.*api masih menyala.*blok else/i);
    assert.ok(messages[0].length < 240);
});

test('Level 3 water feedback explains the comparison and loop in beginner language', () => {
    const [message] = explainExecutedCommands({
        levelNumber: 3, challengeNumber: 2,
        code: 'if isi_air >= kebutuhan_air:\n    for i in range(kebutuhan_air):\n        semprot()\nelse:\n    kiri(1)',
        initialWater: 5,
        commands: [
            { type: 'branch', condition: 'isi_air >= kebutuhan_air', result: true,
                leftValue: 5, rightValue: 3, operator: '>=' },
            { type: 'spray' }, { type: 'spray' }, { type: 'spray' },
        ],
    });
    assert.match(message, /Air di tangki: isi_air = 5/i);
    assert.match(message, /Api perlu: kebutuhan_air = 3/i);
    assert.match(message, /5 cukup untuk 3, hasilnya True/i);
    assert.match(message, /semprot\(\) dilakukan 3 kali/i);
    assert.match(message, /5 menjadi 2/i);
    assert.doesNotMatch(message, /operator|bagian ini|setiap pengulangan/i);
});

test('dialogue waits for every explanation before advancing the challenge', () => {
    const dialogue = new GuideDialogue();
    let advanced = 0;
    dialogue.start([{ message: 'Bergerak' }, { message: 'Mengisi air' }], () => { advanced += 1; });
    assert.equal(dialogue.current.message, 'Bergerak');
    dialogue.next();
    assert.equal(dialogue.current.message, 'Mengisi air');
    assert.equal(advanced, 0);
    dialogue.next();
    assert.equal(dialogue.current, null);
    assert.equal(advanced, 1);
    dialogue.next();
    assert.equal(advanced, 1);
});

test('empty dialogue completes immediately without requesting a popup', () => {
    const dialogue = new GuideDialogue();
    let completed = false;

    const shouldOpen = dialogue.start([], () => { completed = true; });

    assert.equal(shouldOpen, false);
    assert.equal(completed, true);
    assert.equal(dialogue.current, null);
});

test('arriving at a target requests the updated instruction popup', () => {
    const dialogue = new GuideDialogue();

    const shouldOpen = dialogue.start([], () => {}, {
        instructionBefore: 'Pergi ke pompa air.',
        instructionAfter: 'Kamu sudah berada di pompa air! Tulis isi_air = 3.',
    });

    assert.equal(shouldOpen, true);
    assert.equal(dialogue.current, null);
});

test('reset discards pending explanations and prevents a stale challenge advance', () => {
    const dialogue = new GuideDialogue();
    let advanced = false;
    dialogue.start([{ message: 'Selesai' }], () => { advanced = true; });
    dialogue.reset();
    dialogue.next();
    assert.equal(dialogue.current, null);
    assert.equal(advanced, false);
});
