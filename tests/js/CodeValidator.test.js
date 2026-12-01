import test from 'node:test';
import assert from 'node:assert/strict';
import CodeValidator from '../../resources/js/game/core/CodeValidator.js';

const validator = new CodeValidator();

test('isi_air with the required amount completes the variable challenge', () => {
    const result = validator.validateVariable('isi_air = 3', 3);

    assert.equal(result.syntaxValid, true);
    assert.equal(result.conceptValid, true);
    assert.equal(result.missionSuccess, true);
    assert.deepEqual(result.actions, {
        water: 3,
        commands: [{ type: 'setWater', amount: 3 }],
    });
});

test('isi_air must contain exactly the amount requested by Challenge 1', () => {
    for (const water of [0, 2]) {
        const result = validator.validateVariable(`isi_air = ${water}`, 3);

        assert.equal(result.syntaxValid, true);
        assert.equal(result.missionSuccess, false);
        assert.deepEqual(result.actions, {
            water,
            commands: [{ type: 'setWater', amount: water }],
        });
    }
    for (const water of [4, 5]) {
        const result = validator.validateVariable(`isi_air = ${water}`, 3);
        assert.equal(result.syntaxValid, true);
        assert.equal(result.missionSuccess, false);
        assert.deepEqual(result.actions, {
            water,
            commands: [{ type: 'setWater', amount: water }],
        });
    }
    for (const water of [6, 10]) {
        const result = validator.validateVariable(`isi_air = ${water}`, 3);
        assert.equal(result.syntaxValid, false);
        assert.equal(result.exceededWaterTarget, true);
        assert.equal(result.actions, null);
        assert.match(result.message, /5 unit/);
    }
});

test('Challenge 2 adds two units to the saved water at Pos 1', () => {
    const result = validator.validateVariable('atas(2)\nkanan(8)\nbawah(1)\nisi_air = isi_air + 2', 5, 2);
    assert.equal(result.syntaxValid, true);
    assert.equal(result.conceptValid, true);
    assert.equal(result.missionSuccess, true);
    assert.deepEqual(result.actions.commands.at(-1), { type: 'addWater', amount: 2 });
    for (const code of ['isi_air = 5', 'isi_air = isi_air + 3', 'isi_air += 3', 'isi_air -= 2']) {
        assert.equal(validator.validateVariable(code, 5, 2).syntaxValid, false, code);
    }
    for (const code of ['isi_air += 3', 'isi_air = isi_air + 3', 'isi_air += 2\nisi_air += 2']) {
        const overfill = validator.validateVariable(code, 5, 2);
        assert.equal(overfill.exceededWaterTarget, true);
        assert.equal(overfill.actions, null);
    }
});

test('Challenge 2 accepts compound assignment as the same two-unit addition', () => {
    const result = validator.validateVariable('isi_air += 2', 5, 2);
    assert.equal(result.syntaxValid, true);
    assert.equal(result.missionSuccess, true);
    assert.deepEqual(result.actions.commands, [{ type: 'addWater', amount: 2 }]);
    assert.match(result.message, /3.*5|2 unit/);
});

test('Challenge 3 copies the saved tank value and then clears the tank', () => {
    const result = validator.validateVariable(
        'kanan(6)\natas(7)\nkanan(4)\nair_pos = isi_air\nisi_air = 0',
        5,
        3,
    );

    assert.equal(result.syntaxValid, true);
    assert.equal(result.missionSuccess, true);
    assert.deepEqual(result.actions.commands.slice(-2), [{ type: 'transferWater' }, { type: 'clearWater' }]);

    for (const invalidCode of [
        'isi_air = 5',
        'air_pos = 5',
        'air_pos = isi_air',
        'air_pos_2 = isi_air',
        'air_pos = isi_air\nair_pos = isi_air',
        'isi_air = 0\nair_pos = isi_air',
    ]) {
        const invalidResult = validator.validateVariable(invalidCode, 5, 3);
        assert.equal(invalidResult.syntaxValid, false, invalidCode);
        assert.equal(invalidResult.actions, null, invalidCode);
    }
});

test('Challenge 3 can accumulate into an initialized post using compound assignment', () => {
    const result = validator.validateVariable('air_pos = 0\nair_pos += isi_air\nisi_air = 0', 5, 3);
    assert.equal(result.syntaxValid, true);
    assert.equal(result.missionSuccess, true);
    assert.deepEqual(result.actions.commands, [
        { type: 'initializePostWater' },
        { type: 'addPostWater' },
        { type: 'clearWater' },
    ]);
    for (const invalid of [
        'air_pos += isi_air\nisi_air = 0',
        'air_pos = 0\nair_pos += isi_air',
        'air_pos = 0\nair_pos += isi_air\nair_pos += isi_air\nisi_air = 0',
        'air_pos = 0\nair_pos = isi_air\nisi_air = 0',
    ]) {
        assert.equal(validator.validateVariable(invalid, 5, 3).syntaxValid, false, invalid);
    }
});

test('blank lines, Windows line endings, comments and spacing are supported', () => {
    const result = validator.validateVariable('# Isi air\r\nisi_air\t= 3 # unit\r\n\r\n', 3);

    assert.equal(result.missionSuccess, true);
});

test('invalid, unsafe, and fire-extinguishing commands return no actions', () => {
    const invalidCodes = [
        '',
        '# komentar saja',
        'semprot(isi_air)',
        'jumlah_air = 3',
        'air = 3',
        'isi_air == 3',
        'isi_air = -3',
        'isi_air = 3.5',
        'isi_air = 03',
        'isi_air = 9007199254740992',
        'isi_air = "3"',
        'isi_air = 1 + 2',
        'isi_air = 3; alert(1)',
        'isi_air = 3\nimport os',
        'isi_air = 3\nfor i in range(3):\n    semprot()',
        'isi_air = 3\nif isi_air == 3:\n    semprot(isi_air)',
    ];

    for (const code of invalidCodes) {
        const result = validator.validateVariable(code, 3);
        assert.equal(result.syntaxValid, false, code);
        assert.equal(result.missionSuccess, false, code);
        assert.equal(result.actions, null, code);
        assert.notEqual(result.message, '', code);
    }
});

test('movement sequence is returned in source order', () => {
    const code = [
        'atas(3)',
        'kiri(2)',
        'kanan(1)',
        'bawah(1)',
        'isi_air = 3',
    ].join('\n');
    const result = validator.validateVariable(code, 3);

    assert.equal(result.syntaxValid, true);
    assert.deepEqual(result.actions.commands, [
        { type: 'move', direction: 'north' },
        { type: 'move', direction: 'north' },
        { type: 'move', direction: 'north' },
        { type: 'move', direction: 'west' },
        { type: 'move', direction: 'west' },
        { type: 'move', direction: 'east' },
        { type: 'move', direction: 'south' },
        { type: 'setWater', amount: 3 },
    ]);
});

test('assignment keeps its source order so movement can reach the pump first', () => {
    const result = validator.validateVariable([
        'atas(3)',
        'isi_air = 3',
    ].join('\n'), 3);

    assert.equal(result.syntaxValid, true);
    assert.deepEqual(result.actions.commands, [
        { type: 'move', direction: 'north' },
        { type: 'move', direction: 'north' },
        { type: 'move', direction: 'north' },
        { type: 'setWater', amount: 3 },
    ]);
});

test('movement tutorial works without declaring isi_air', () => {
    const result = validator.validateVariable('kanan(2)', 3);

    assert.equal(result.syntaxValid, true);
    assert.equal(result.conceptValid, true);
    assert.equal(result.missionSuccess, false);
    assert.deepEqual(result.actions, {
        water: 0,
        commands: [
            { type: 'move', direction: 'east' },
            { type: 'move', direction: 'east' },
        ],
    });
});

test('unsupported movement and more than 120 commands are rejected', () => {
    const unsupported = validator.validateVariable('isi_air = 3\nmaju(1)', 3);
    const oldBackwardCommand = validator.validateVariable('isi_air = 3\nmundur(1)', 3);
    const missingStepCount = validator.validateVariable('isi_air = 3\nkanan()', 3);
    const tooLong = validator.validateVariable('isi_air = 3\natas(121)', 3);

    assert.equal(unsupported.syntaxValid, false);
    assert.equal(unsupported.actions, null);
    assert.equal(oldBackwardCommand.syntaxValid, false);
    assert.equal(oldBackwardCommand.actions, null);
    assert.equal(missingStepCount.syntaxValid, false);
    assert.equal(missingStepCount.actions, null);
    assert.equal(tooLong.syntaxValid, false);
    assert.equal(tooLong.actions, null);
});

test('Level 1 feedback identifies the incorrect line and shows the expected code form', () => {
    const result = validator.validateVariable('isi_air == 3', 3);
    assert.equal(result.syntaxValid, false);
    assert.match(result.message, /Baris 1/);
    assert.match(result.message, /isi_air == 3/);
    assert.match(result.message, /isi_air = angka/);
});

test('Level 1 FINISH accepts movement and rejects new assignments without an evaluation', () => {
    const movement = validator.validateVariable('kanan(15)', 5, 4);
    assert.equal(movement.syntaxValid, true);
    assert.equal(movement.conceptValid, true);
    assert.equal(movement.actions.commands.length, 15);
    assert.equal(validator.validateVariable('isi_air = 5', 5, 4).syntaxValid, false);
    for (const code of ['air_pos = 0', 'air_pos += isi_air']) {
        const result = validator.validateVariable(code, 5, 4);
        assert.equal(result.syntaxValid, false);
        assert.match(result.message, /FINISH/);
    }
});

test('Level 1 rejects split identifiers, split numbers, and unexpected indentation', () => {
    for (const code of ['isi_ air = 3', 'i s i _ a i r = 3', 'isi_air = 1 2',
        'ka nan(1)', 'kanan(1 2)', '    isi_air = 3', '\tkanan(1)']) {
        const result = validator.validateVariable(code, 3);
        assert.equal(result.syntaxValid, false, code);
        assert.equal(result.actions, null, code);
        assert.ok(result.message, code);
    }
    assert.equal(validator.validateVariable('kanan ( 2 )\nisi_air\t=\t3', 3).missionSuccess, true);
    assert.equal(validator.validateVariable('air_ pos = isi_air', 5, 3).syntaxValid, false);
    assert.equal(validator.validateVariable('air_pos = isi_ air', 5, 3).syntaxValid, false);
});

test('Level 1 action limit includes assignments and transfer', () => {
    for (const [assignment, challenge, allowedSteps] of [
        ['isi_air = 3', 1, 119],
        ['air_pos = isi_air\nisi_air = 0', 3, 118],
    ]) {
        for (const steps of [allowedSteps, allowedSteps + 1]) {
            for (const code of [`kanan(${steps})\n${assignment}`, `${assignment}\nkanan(${steps})`]) {
                const result = validator.validateVariable(code, 3, challenge);
                assert.equal(result.syntaxValid, steps === allowedSteps, code);
                if (steps === allowedSteps) assert.equal(result.actions.commands.length, 120);
                else assert.equal(result.actions, null);
            }
        }
    }
});
