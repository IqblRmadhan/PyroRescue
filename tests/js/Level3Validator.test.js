import test from 'node:test';
import assert from 'node:assert/strict';
import * as level3 from '../../resources/js/game/levels/level3/Level3Validator.js';
const parse = (code) => level3.validateLevel3(code, 4, 4);
const commands = (code) => { const result = parse(code); assert.equal(result.syntaxValid, true, result.message); return result.actions.commands; };
const evaluation = `if api_padam:
    selamatkan_bekantan()
elif isi_air >= kebutuhan_air:
    for hitungan in range(kebutuhan_air):
        semprot()`;
test('accepts simple if-elif evaluation and checks equal water', () => {
    const ast = commands(evaluation);
    assert.equal(typeof level3.validateLevel3Behavior, 'function');
    assert.equal(level3.validateLevel3Behavior(ast, 'evaluation').valid, true);
    assert.equal(level3.validateLevel3Behavior(commands(evaluation.replace('>=', '>')), 'evaluation').valid, false);
    assert.equal(parse(evaluation).features.hasLoop, true);
    assert.equal(parse(evaluation).features.hasElif, true);
});
test('checks route, water, rescue, nested and habitat behavior', () => {
    const examples = {
        route: 'if jalur_aman:\n  atas(3)\nelse:\n  kanan(2)',
        routeHorizontal: 'if jalur_atas_aman:\n  atas(3)\nelif jalur_kiri_aman:\n  kiri(2)\nelse:\n  bawah(1)',
        water: 'if isi_air >= kebutuhan_air:\n  for j in range(kebutuhan_air):\n    semprot()\nelse:\n  kiri(1)',
        rescue: 'if api_padam:\n  selamatkan_bekantan()\nelse:\n  bawah(1)',
        nested: 'if bekantan_terjebak:\n  if api_padam:\n    selamatkan_bekantan()\n  else:\n    kiri(1)\nelse:\n  lanjut_patroli()',
        habitat: 'if bekantan_terjebak:\n  if jalur_aman:\n    if api_padam:\n      selamatkan_bekantan()\n    else:\n      kiri(1)\n  else:\n    kiri(1)\nelse:\n  lanjut_patroli()',
    };
    for (const [kind, code] of Object.entries(examples)) {
        assert.equal(level3.validateLevel3Behavior(commands(code), kind).valid, true, kind);
        assert.equal(level3.validateLevel3Behavior(commands('maju(1)'), kind).valid, false, kind);
    }
    const literalWaterLoop = examples.water.replace('range(kebutuhan_air)', 'range(3)');
    const literalResult = level3.validateLevel3Behavior(commands(literalWaterLoop), 'water');
    assert.equal(literalResult.valid, false);
    assert.match(literalResult.message, /range\(kebutuhan_air\)/);
    const belowFireResult = level3.validateLevel3Behavior(
        commands(examples.water.replace('kiri(1)', 'bawah(1)')),
        'water',
    );
    assert.equal(belowFireResult.valid, false);
    const unsafeNestedResult = level3.validateLevel3Behavior(
        commands(examples.nested.replace('kiri(1)', 'bawah(1)')),
        'nested',
    );
    assert.equal(unsafeNestedResult.valid, false);
});
test('uses the bekantan-specific rescue command and rejects the old generic name', () => {
    const current = parse('if api_padam:\n  selamatkan_bekantan()\nelse:\n  bawah(1)');
    assert.equal(current.syntaxValid, true, current.message);
    assert.equal(current.actions.commands[0].body[0].type, 'rescue');
    assert.equal(parse('selamatkan_hewan()').syntaxValid, false);
});

test('uses bekantan_terjebak as the Level 3 rescue condition', () => {
    const code = 'if bekantan_terjebak:\n  lanjut_patroli()\nelse:\n  lanjut_patroli()';
    const result = parse(code);
    assert.equal(result.syntaxValid, true, result.message);
    assert.equal(result.actions.commands[0].condition.left, 'bekantan_terjebak');
});
test('Level 3 rejects mundur and uses explicit map directions', () => {
    assert.equal(parse('mundur(1)').syntaxValid, false);
    assert.equal(parse('bawah(1)').syntaxValid, true);
});
test('awaits live actions before reevaluating conditions', async () => {
    const state = { isi_air: 1, kebutuhan_air: 1, api_padam: false };
    const actions = [];
    await level3.executeLevel3Program(commands('semprot()\nif api_padam:\n  selamatkan_bekantan()'), state, async (action) => {
        await Promise.resolve();
        actions.push(action.type);
        if (action.type === 'spray') { state.isi_air = 0; state.api_padam = true; }
    });
    assert.deepEqual(actions, ['spray', 'branch', 'rescue']);
    assert.equal(state.isi_air, 0);
});
test('branch events expose the compared values for clear feedback', async () => {
    const booleanEvents = [];
    await level3.executeLevel3Program(commands('if jalur_aman:\n  kanan(1)\nelse:\n  kiri(1)'), {
        jalur_aman: true,
    }, async (action) => { booleanEvents.push(action); });
    assert.deepEqual(booleanEvents[0], {
        type: 'branch', line: 1, condition: 'jalur_aman', result: true,
        leftValue: true, rightValue: undefined, operator: undefined,
    });

    const comparisonEvents = [];
    await level3.executeLevel3Program(commands('if isi_air >= kebutuhan_air:\n  kanan(1)\nelse:\n  kiri(1)'), {
        isi_air: 2, kebutuhan_air: 3,
    }, async (action) => { comparisonEvents.push(action); });
    assert.deepEqual(comparisonEvents[0], {
        type: 'branch', line: 3, condition: 'isi_air >= kebutuhan_air', result: false,
        leftValue: 2, rightValue: 3, operator: '>=',
    });
});
test('simulates water and fire and accepts integer locals and aliases', async () => {
    const state = { isi_air: 0, kebutuhan_air: 2, api_padam: false };
    await level3.executeLevel3Program(commands('isi_air = 5\njumlah = 2\nfor n in range(jumlah):\n  semprot()'), state);
    assert.equal(state.isi_air, 3);
    assert.equal(state.api_padam, true);
    commands('atas(1)\nbawah(1)\nmaju(1)\nkanan(1)\nkiri(1)');
});
test('rejects unsafe code, malformed hidden branches, world writes and capacity overflow', () => {
    for (const code of ['api_padam = True', 'jalur_aman = 1', 'kebutuhan_air = 1', 'isi_air = 6', 'import os', '__proto__ = 2', 'for isi_air in range(2):\n  semprot()', 'if api_padam:\n  semprot()\nelse:\n  os.system("x")', 'if api_padam\n  semprot()', 'if api_padam:\nsemprot()', 'maju(1);semprot()', 'maju(-1)', 'if api_padam:\n\tsemprot()']) {
        assert.equal(parse(code).syntaxValid, false, code);
    }
});

test('rejects zero repetitions and multiple actions inside a spray loop', () => {
    const zeroLoop = parse('for i in range(0):\n  semprot()');
    assert.equal(zeroLoop.syntaxValid, false);
    assert.match(zeroLoop.message, /minimal 1|setidaknya 1/i);

    const repeatedBody = parse('for i in range(1):\n  semprot()\n  semprot()');
    assert.equal(repeatedBody.syntaxValid, false);
    assert.match(repeatedBody.message, /satu.*semprot/i);
});

test('habitat fallback returns west to the adjacent safe checkpoint', () => {
    const safeFallback = commands('if bekantan_terjebak:\n  if jalur_aman:\n    if api_padam:\n      selamatkan_bekantan()\n    else:\n      kiri(1)\n  else:\n    kiri(1)\nelse:\n  lanjut_patroli()');
    assert.equal(level3.validateLevel3Behavior(safeFallback, 'habitat').valid, true);

    const blockedFallback = commands('if bekantan_terjebak:\n  if jalur_aman:\n    if api_padam:\n      selamatkan_bekantan()\n    else:\n      bawah(1)\n  else:\n    kiri(1)\nelse:\n  lanjut_patroli()');
    assert.equal(level3.validateLevel3Behavior(blockedFallback, 'habitat').valid, false);
});
test('stops bounded execution and fails missing locals without hanging', async () => {
    assert.equal(parse('maju(121)').syntaxValid, false);
    assert.equal(parse('for i in range(120):\n  for j in range(120):\n    maju(1)').syntaxValid, false);
    assert.equal(parse('for i in range(tidak_ada):\n  semprot()').syntaxValid, false);
    await assert.rejects(level3.executeLevel3Program(commands('semprot()'), { isi_air: 0, kebutuhan_air: 2, api_padam: false }), /air/i);
});

test('rejects incorrect decisions even if their live happy path would succeed', () => {
    const wrong = evaluation.replaceAll('selamatkan_bekantan()', 'kanan(1)');
    assert.equal(level3.validateLevel3Behavior(commands(wrong), 'evaluation').valid, false);
    const result = level3.validateLevel3Behavior(commands(evaluation.replaceAll('selamatkan_bekantan()', 'maju(1)')), 'evaluation');
    assert.equal(result.valid, false);
    assert.match(result.message, /Kasus A/);
});
test('behavior errors use player-facing action names', () => {
    const result = level3.validateLevel3Behavior(commands('if jalur_aman:\n  atas(1)\nelse:\n  bawah(1)'), 'routeHorizontal');
    assert.equal(result.valid, false);
    assert.doesNotMatch(result.message, /move:|spray|rescue|patrol/);
    assert.match(result.message, /kanan\(2\)|kiri\(2\)/);
});
test('behavior errors state the active condition, actual command, and expected command', () => {
    const result = level3.validateLevel3Behavior(
        commands('if jalur_aman:\n  atas(2)\nelse:\n  kanan(2)'),
        'route',
    );
    assert.equal(result.valid, false);
    assert.match(result.message, /jalur_aman = True/);
    assert.match(result.message, /kode menjalankan atas\(2\)/);
    assert.match(result.message, /Seharusnya atas\(3\)/);
});
test('water comparison feedback explains a reversed operator and gives the required condition', () => {
    const result = level3.validateLevel3Behavior(
        commands('if isi_air <= kebutuhan_air:\n  for i in range(kebutuhan_air):\n    semprot()\nelse:\n  kiri(1)'),
        'water',
    );
    assert.equal(result.valid, false);
    assert.match(result.message, /isi_air <= kebutuhan_air/);
    assert.match(result.message, /isi_air >= kebutuhan_air/);
    assert.match(result.message, /else: kiri\(1\)/);
});
test('stops when scene rejects an action and never executes later commands', async () => {
    const seen = [];
    await assert.rejects(level3.executeLevel3Program(commands('maju(3)\nsemprot()'), {}, (action) => {
        seen.push(action.type);
        return false;
    }), /dihentikan/);
    assert.deepEqual(seen, ['move']);
});
