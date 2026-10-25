import test from 'node:test';
import assert from 'node:assert/strict';
import {
    isLevel3RouteFogTile,
    level3RouteFogLayout,
    level3RouteFogTextureKey,
    shouldBlockLevel3RouteFog,
} from '../../resources/js/game/Level3RouteFog.js';

test('route fog keeps the north road blocked throughout Challenge 1', () => {
    for (const row of [15, 16, 17]) assert.equal(isLevel3RouteFogTile(24, row), true);
    assert.equal(isLevel3RouteFogTile(24, 18), false);
    assert.equal(shouldBlockLevel3RouteFog(1), true);
    assert.equal(shouldBlockLevel3RouteFog(2), false);
});

test('Level 3 fog uses a small layered cloud composition around the blocked road', () => {
    assert.equal(level3RouteFogTextureKey, 'level3-route-fog-cloud');
    assert.notEqual(level3RouteFogTextureKey, 'level1-cloud');
    assert.ok(level3RouteFogLayout.length >= 6 && level3RouteFogLayout.length <= 10);
    assert.deepEqual(new Set(level3RouteFogLayout.map(puff => puff.layer)), new Set(['back', 'front', 'wisp']));

    const positions = level3RouteFogLayout.map(puff => puff.x);
    assert.ok(Math.min(...positions) <= 820);
    assert.ok(Math.max(...positions) >= 1140);
});

test('route fog is flatter than Level 1 clouds and moves slowly', () => {
    for (const puff of level3RouteFogLayout) {
        assert.ok(puff.scaleX > puff.scaleY, `${puff.layer} should be horizontally stretched`);
        assert.ok(puff.duration >= 2600, `${puff.layer} should drift smoothly`);
        assert.ok(Math.abs(puff.driftX) <= 18);
        assert.ok(Math.abs(puff.driftY) <= 6);
    }
});
