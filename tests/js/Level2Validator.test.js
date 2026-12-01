import test from 'node:test';
import assert from 'node:assert/strict';
import CodeValidator from '../../resources/js/game/core/CodeValidator.js';

const validator = new CodeValidator();

test('evaluation accepts a fresh water variable and a variable controlled loop', () => {
    const water = validator.validateLoop('isi_air = 5', 5, 4);
    assert.deepEqual(water.actions.commands, [{ type: 'setWater', amount: 5 }]);
    const fire = validator.validateLoop('jumlah_semprot = 5\nfor i in range(jumlah_semprot):\n    semprot()', 5, 4);
    assert.equal(fire.missionSuccess, true);
    assert.deepEqual(
        validator.validateLoop('isi_air = 2', 5, 4).actions.commands,
        [{ type: 'setWater', amount: 2 }],
    );
    assert.deepEqual(
        validator.validateLoop('isi_air = 6', 5, 4).actions.commands,
        [{ type: 'setWater', amount: 6 }],
    );
    assert.match(validator.validateLoop('isi_air = 7', 5, 4).message, /melebihi kapasitas tangki 6 unit/);
    assert.equal(validator.validateLoop('for i in range(5):\n    semprot()', 5, 4).conceptValid, false);
});

test('Level 2 parser preserves a six-unit assignment before C1 sprays', () => {
    const result = validator.validateLoop(
        'kanan(17)\nisi_air = 6\nbawah(3)\nkanan(2)\nsemprot()\nsemprot()', 2, 1,
    );
    assert.equal(result.syntaxValid, true);
    assert.equal(result.conceptValid, true);
    assert.equal(result.actions.commands[17].type, 'setWater');
    assert.equal(result.actions.commands[17].amount, 6);
    assert.deepEqual(result.actions.commands.slice(-2), [{ type: 'spray' }, { type: 'spray' }]);
    const partial = validator.validateLoop('isi_air = 3\nisi_air = 3', 2, 1);
    assert.deepEqual(partial.actions.commands, [
        { type: 'setWater', amount: 3 },
        { type: 'setWater', amount: 3 },
    ]);
    assert.equal(partial.missionSuccess, false);
    assert.match(validator.validateLoop('isi_air = 7', 2, 1).message, /melebihi kapasitas tangki 6 unit/);
});

test('Level 2 preserves movement order and expands four loop iterations into sprays', () => {
    const result = validator.validateLoop('kanan(2)\nfor i in range(4):\n    semprot()', 4, 2);
    assert.equal(result.syntaxValid, true);
    assert.equal(result.conceptValid, true);
    assert.equal(result.missionSuccess, true);
    assert.deepEqual(result.actions.commands, [
        { type: 'move', direction: 'east' }, { type: 'move', direction: 'east' },
        { type: 'spray' }, { type: 'spray' }, { type: 'spray' }, { type: 'spray' },
    ]);
});

test('Level 2 accepts direct sprays in the introduction and checks the exact count', () => {
    const enough = validator.validateLoop('semprot()\nsemprot()', 2, 1);
    assert.equal(enough.conceptValid, true);
    assert.equal(enough.missionSuccess, true);
    assert.equal(validator.validateLoop('semprot()', 2, 1).missionSuccess, false);
    assert.equal(validator.validateLoop('for i in range(2):\n    semprot()', 1, 2).missionSuccess, false);
});

test('later challenges require the requested learning concept', () => {
    assert.equal(validator.validateLoop('semprot()\nsemprot()\nsemprot()\nsemprot()', 4, 2).conceptValid, false);
    assert.equal(validator.validateLoop('for i in range(3):\n    semprot()', 3, 3).conceptValid, false);
    const result = validator.validateLoop('jumlah_semprot = 3\nfor i in range(jumlah_semprot):\n    semprot()', 3, 3);
    assert.equal(result.conceptValid, true);
    assert.equal(result.missionSuccess, true);
    assert.equal(result.actions.sprayCount, 3);
});

test('one loop iteration cannot hide several spray actions', () => {
    for (const [code, challengeNumber, requiredWater] of [
        ['for i in range(2):\n    semprot()\n    semprot()', 2, 4],
        ['jumlah_semprot = 1\nfor i in range(jumlah_semprot):\n    semprot()\n    semprot()\n    semprot()', 3, 3],
        ['jumlah_semprot = 1\nfor i in range(jumlah_semprot):\n    semprot()\n    semprot()\n    semprot()\n    semprot()\n    semprot()', 4, 5],
    ]) {
        const result = validator.validateLoop(code, requiredWater, challengeNumber);
        assert.equal(result.syntaxValid, false, code);
        assert.equal(result.actions, null, code);
        assert.match(result.message, /satu semprot\(\)/i, code);
    }
});

test('movement alone remains valid so the player can approach a fire over multiple runs', () => {
    const result = validator.validateLoop('atas(3)', 3, 3);
    assert.equal(result.syntaxValid, true);
    assert.equal(result.conceptValid, true);
    assert.equal(result.missionSuccess, false);
});

test('comments and CRLF preserve loop indentation', () => {
    const result = validator.validateLoop('# latihan\r\nfor i in range(2): # ulangi\r\n    # aksi\r\n    semprot()\r\n', 2, 2);
    assert.equal(result.missionSuccess, true);
    assert.equal(result.actions.sprayCount, 2);
});

test('unsupported Python and malformed loops never produce executable actions', () => {
    for (const code of [
        'import os', 'semprot(3)', 'for i in range(3)\n    semprot()',
        'for i in range(3):\nsemprot()', '    semprot()',
        'for i in range(jumlah_semprot):\n    semprot()',
        'for i in range(3):\n    kanan(1)', 'while True:\n    semprot()',
        'for i in range(3):\n    semprot()\n      semprot()',
        'jumlah_semprot = -1', 'for i in range(999999999):\n    semprot()',
        'kanan(121)', 'sem prot()', 'jumlah_ semprot = 2',
        'for pass in range(3):\n    semprot()', 'for None in range(3):\n    semprot()',
    ]) {
        const result = validator.validateLoop(code, 3, 2);
        assert.equal(result.syntaxValid, false, code);
        assert.equal(result.actions, null, code);
    }
});

test('loop mistakes return specific feedback for beginner errors', () => {
    const missingColon = validator.validateLoop('for i in range(4)\n    semprot()', 4, 2);
    assert.equal(missingColon.syntaxValid, false);
    assert.match(missingColon.message, /tanda :/i);

    const zeroLoop = validator.validateLoop('for i in range(0):\n    semprot()', 4, 2);
    assert.equal(zeroLoop.syntaxValid, false);
    assert.match(zeroLoop.message, /minimal 1 kali/i);

    const evaluationLiteral = validator.validateLoop('for i in range(5):\n    semprot()', 5, 4);
    assert.equal(evaluationLiteral.syntaxValid, true);
    assert.equal(evaluationLiteral.conceptValid, false);
    assert.match(evaluationLiteral.message, /variabel jumlah_semprot/i);
});

test('Level 2 feedback identifies the typed line and the required loop pattern', () => {
    const unknown = validator.validateLoop('sem prot()', 3, 2);
    assert.equal(unknown.syntaxValid, false);
    assert.match(unknown.message, /Baris 1/);
    assert.match(unknown.message, /sem prot\(\)/);

    const directSprays = validator.validateLoop('semprot()\nsemprot()', 3, 2);
    assert.equal(directSprays.conceptValid, false);
    assert.match(directSprays.message, /Kode memakai pola/);
    assert.match(directSprays.message, /for dan range/);
});

test('the total expanded action budget includes all loops and movements', () => {
    const code = 'for i in range(60):\n    semprot()\nfor j in range(61):\n    semprot()';
    assert.equal(validator.validateLoop(code, 3, 2).syntaxValid, false);
});

test('pasted nonstandard indentation returns feedback instead of throwing', () => {
    for (const indentation of ['\u00a0'.repeat(4), '\u2003', '\v', ' \t']) {
        const result = validator.validateLoop(`for i in range(1):\n${indentation}semprot()`, 1, 2);
        assert.equal(result.syntaxValid, false);
        assert.equal(result.actions, null);
        assert.ok(result.message);
    }
    assert.equal(validator.validateLoop('for i in range(1):\n\tsemprot()', 1, 2).missionSuccess, true);
});
