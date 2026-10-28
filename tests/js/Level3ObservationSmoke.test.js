import test from 'node:test';
import assert from 'node:assert/strict';
import {
    level3ObservationSmokeLayout,
    level3ObservationSmokeTextureKey,
    shouldRevealLevel3ObservedFire,
    shouldShowLevel3ObservationSmoke,
} from '../../resources/js/game/levels/level3/Level3ObservationSmoke.js';

test('observation smoke covers only the second fire before the tower is reached', () => {
    assert.equal(shouldShowLevel3ObservationSmoke(2, 0), true);
    assert.equal(shouldShowLevel3ObservationSmoke(2, 1), false);
    assert.equal(shouldShowLevel3ObservationSmoke(1, 0), false);
    assert.equal(level3ObservationSmokeTextureKey, 'level3-observation-smoke');
    assert.equal(level3ObservationSmokeLayout.length, 5);
});

test('second fire reveal runs only after completing the observation tower step', () => {
    assert.equal(shouldRevealLevel3ObservedFire(2, 0, 1), true);
    assert.equal(shouldRevealLevel3ObservedFire(2, 1, 2), false);
    assert.equal(shouldRevealLevel3ObservedFire(1, 0, 1), false);
});

test('observation smoke stays local to the lower fire and drifts gently', () => {
    for (const puff of level3ObservationSmokeLayout) {
        assert.ok(puff.x >= 900 && puff.x <= 1080);
        assert.ok(puff.y >= 940 && puff.y <= 1060);
        assert.ok(Math.abs(puff.driftX) <= 10);
        assert.ok(puff.driftY < 0);
    }
});
