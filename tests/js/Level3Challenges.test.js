import test from 'node:test';
import assert from 'node:assert/strict';
import challenges, {
    getLevel3Hints,
    getLevel3WaterTarget,
    shouldShowLevel3RouteMarker,
} from '../../resources/js/game/levels/level3/Level3Challenges.js';

test('water collection steps tell the empty PyroPad which value must be typed', () => {
    assert.equal(getLevel3WaterTarget(1, 1), 4);
    assert.equal(getLevel3WaterTarget(2, 2), 5);
    assert.equal(getLevel3WaterTarget(3, 3), 5);
    assert.equal(getLevel3WaterTarget(1, 2), null);
});

test('only the active route decision shows its red marker', () => {
    assert.equal(shouldShowLevel3RouteMarker(1, 0), false);
    assert.equal(shouldShowLevel3RouteMarker(1, 1), false);
    assert.equal(shouldShowLevel3RouteMarker(1, 2), true);
    assert.equal(shouldShowLevel3RouteMarker(1, 3), false);
    assert.equal(shouldShowLevel3RouteMarker(2, 2), false);
    assert.equal(shouldShowLevel3RouteMarker(3, 0), true);
    assert.equal(shouldShowLevel3RouteMarker(3, 1), true);
    assert.equal(shouldShowLevel3RouteMarker(3, 2), false);
});

test('Challenge 3 uses one crossing marker and continues directly to the habitat', () => {
    const steps = challenges[3].steps;

    assert.equal(steps.length, 5);
    assert.deepEqual(steps[0].target, { column: 24, row: 12 });
    assert.deepEqual(steps[1].target, { column: 24, row: 12 });
    assert.equal(steps[1].behavior, 'routeHorizontal');
    assert.equal(steps[2].behavior, 'habitat');
    assert.equal(steps.some(step => step.label.includes('pemeriksaan kiri')), false);
});

test('Level 3 hints follow the active sub-mission instead of mixing challenge topics', () => {
    assert.match(getLevel3Hints(1, 1)[0], /ambil 4 unit air.*isi_air/i);
    assert.match(getLevel3Hints(1, 2)[0], /jalur_aman/i);
    assert.match(getLevel3Hints(1, 3)[0], /range\(2\)/i);
    assert.match(getLevel3Hints(3, 2)[0], /bekantan_terjebak/i);
    assert.deepEqual(getLevel3Hints(4, 1), []);
    assert.deepEqual(getLevel3Hints(99, 0), []);
    assert.ok(challenges[1].steps[1].hints.length > 0);
});

test('coding mission labels and instructions name the variables being learned', () => {
    const expectedVariables = [
        [1, 2, ['jalur_aman']],
        [1, 3, ['i']],
        [1, 4, ['api_padam']],
        [2, 1, ['isi_air', 'kebutuhan_air']],
        [2, 3, ['isi_air', 'kebutuhan_air']],
        [2, 4, ['bekantan_terjebak', 'api_padam']],
        [3, 1, ['jalur_atas_aman', 'jalur_kiri_aman']],
        [3, 2, ['bekantan_terjebak', 'jalur_aman', 'api_padam']],
        [4, 1, ['api_padam', 'isi_air', 'kebutuhan_air']],
    ];

    for (const [challenge, step, variables] of expectedVariables) {
        const mission = challenges[challenge].steps[step];
        const text = `${mission.label} ${mission.instruction}`;
        for (const variable of variables) assert.match(text, new RegExp(variable));
    }
});
