import test from 'node:test';
import assert from 'node:assert/strict';
import challenges, * as level2Config from '../../resources/js/game/levels/level2/Level2Challenges.js';

test('fire presentation distinguishes active, upcoming, and extinguished fires', () => {
    assert.equal(typeof level2Config.getFirePresentation, 'function');

    assert.deepEqual(level2Config.getFirePresentation(1, 1, 0, challenges), {
        completed: false,
        label: 'CHALLENGE 1 • 2× SEMPROT',
        markerState: 'visible',
    });
    assert.deepEqual(level2Config.getFirePresentation(2, 1, 0, challenges), {
        completed: false,
        label: 'CHALLENGE 2 • 4× SEMPROT',
        markerState: 'visible',
    });
    assert.equal(level2Config.getFirePresentation(3, 1, 0, challenges).label, 'CHALLENGE 3 • 3× SEMPROT');
    assert.deepEqual(level2Config.getFirePresentation(1, 2, 0, challenges), {
        completed: true,
        label: 'CHALLENGE 1 • PADAM',
        markerState: 'completed',
    });
});

test('active fire label shows the remaining sprays', () => {
    assert.equal(typeof level2Config.getFirePresentation, 'function');
    assert.equal(level2Config.getFirePresentation(3, 3, 1, challenges).label, 'CHALLENGE 3 • SISA 2 SEMPROT');
});

test('pump animation cycles follow the assigned water amount', () => {
    assert.equal(level2Config.getPumpAnimationCycleCount(0), 0);
    assert.equal(level2Config.getPumpAnimationCycleCount(3), 3);
    assert.equal(level2Config.getPumpAnimationCycleCount(6), 6);
});

test('water targets support the Challenge 3 refill and five-spray evaluation', () => {
    assert.equal(level2Config.getLevel2WaterTarget(1, challenges), 6);
    assert.equal(level2Config.getLevel2WaterTarget(3, challenges), 3);
    assert.equal(level2Config.getLevel2WaterTarget(4, challenges), 5);
    assert.equal(level2Config.getLevel2WaterCapacity(1), 6);
    assert.equal(level2Config.getLevel2WaterCapacity(4), 6);
    assert.equal(level2Config.isLevel2WaterTargetComplete(1, 3, challenges), false);
    assert.equal(level2Config.isLevel2WaterTargetComplete(1, 6, challenges), true);
    assert.equal(level2Config.isLevel2WaterTargetComplete(3, 2, challenges), false);
    assert.equal(level2Config.isLevel2WaterTargetComplete(3, 3, challenges), true);
    assert.equal(level2Config.isLevel2WaterTargetComplete(4, 4, challenges), false);
    assert.equal(level2Config.isLevel2WaterTargetComplete(4, 5, challenges), true);
    assert.equal(level2Config.isLevel2WaterTargetComplete(4, 6, challenges), true);
});

test('Challenge 1 requires six units before the first spray', () => {
    assert.equal(typeof level2Config.canBeginLevel2Spraying, 'function');
    if (!level2Config.canBeginLevel2Spraying) return;

    assert.equal(level2Config.canBeginLevel2Spraying(1, 0, 2, challenges), false);
    assert.equal(level2Config.canBeginLevel2Spraying(1, 0, 6, challenges), true);
    assert.equal(level2Config.canBeginLevel2Spraying(1, 1, 5, challenges), true);
    assert.equal(level2Config.canBeginLevel2Spraying(2, 0, 4, challenges), true);
});

test('water guidance follows the remaining sprays after firefighting starts', () => {
    assert.equal(typeof level2Config.needsLevel2Water, 'function');
    if (!level2Config.needsLevel2Water) return;

    assert.equal(level2Config.needsLevel2Water(1, 2, 0, challenges), true);
    assert.equal(level2Config.needsLevel2Water(1, 5, 1, challenges), false);
    assert.equal(level2Config.needsLevel2Water(2, 0, 0, challenges), true);
    assert.equal(level2Config.needsLevel2Water(3, 2, 1, challenges), false);
    assert.equal(level2Config.needsLevel2Water(3, 1, 1, challenges), true);
    assert.equal(level2Config.needsLevel2Water(4, 3, 2, challenges), false);
});

test('Challenge 1 hint reaches the pump before filling the tank', () => {
    assert.match(challenges[1].hints[1], /kanan\(17\), isi tangki dengan 6 unit air, bawah\(3\), kanan\(2\)/);
    assert.doesNotMatch(challenges[1].hints[1], /kanan\(15\)/);
});

test('evaluation states the variable requirement without revealing the answer', () => {
    const fireTarget = challenges[4].targets.find((target) => target.key === 'fire');
    assert.match(fireTarget.label, /variabel.*jumlah perulangan/i);
    assert.doesNotMatch(fireTarget.label, /jumlah_semprot\s*=/);
});

test('route hints follow the relocated C2 marker', () => {
    assert.match(challenges[2].hints[1], /bawah\(2\), kanan\(4\)\./);
    assert.doesNotMatch(challenges[2].hints[1], /kanan\(4\), bawah\(2\)/);
    assert.match(challenges[3].hints[1], /bawah\(2\), kanan\(4\), bawah\(14\)/);
    assert.match(challenges[3].hints[1], /isi_air = 3/);
    assert.deepEqual(challenges[4].hints, []);
    assert.equal(challenges[4].texture, 'fireEval');
    assert.equal(challenges[4].requiredWater, 5);
    assert.equal(challenges[2].requiredWater, 4);
    assert.equal(challenges[3].requiredWater, 3);
    assert.equal(level2Config.getFirePresentation(4, 4, 0, challenges).label, 'EVALUASI AKHIR');
    assert.equal(level2Config.getFirePresentation(4, 4, 2, challenges).label, 'EVALUASI AKHIR');
    assert.equal(level2Config.getFirePresentation(4, 4, 5, challenges).label, 'EVALUASI AKHIR • PADAM');
});
