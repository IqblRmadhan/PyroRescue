import test from 'node:test';
import assert from 'node:assert/strict';
import {
    isLevel3RouteFogTile,
    level3RouteFogLayout,
    level3RouteFogCameraTargets,
    level3RouteFogTextureKey,
    level3RouteFogUpperRightLayout,
    shouldBlockLevel3RouteFog,
} from '../../resources/js/game/levels/level3/Level3RouteFog.js';
import { isLevel3Walkable, level3Map } from '../../resources/js/game/levels/level3/Level3Map.js';

test('lower route fog remains until Challenge 2 is completed', () => {
    for (const row of [15, 16, 17]) assert.equal(isLevel3RouteFogTile(24, row), true);
    assert.equal(isLevel3RouteFogTile(24, 18), false);
    assert.equal(shouldBlockLevel3RouteFog(1), true);
    assert.equal(shouldBlockLevel3RouteFog(2), true);
});

test('upper and right fog tiles are collision hazards after Challenge 2', () => {
    for (const row of [8, 9, 10, 11]) assert.equal(isLevel3RouteFogTile(24, row, 'upper-right'), true);
    for (const column of [25, 26, 27, 28, 29, 30, 31, 32]) {
        assert.equal(isLevel3RouteFogTile(column, 12, 'upper-right'), true);
    }
    assert.equal(isLevel3RouteFogTile(24, 12, 'upper-right'), false, 'the red plus crossing stays safe');
    assert.equal(isLevel3RouteFogTile(23, 12, 'upper-right'), false, 'the first left step stays safe');
    assert.equal(isLevel3RouteFogTile(22, 12, 'upper-right'), false, 'the second left step stays safe');
});

test('player can reach the crossing marker without touching the new fog', () => {
    const queue = [level3Map.post];
    const visited = new Set();

    while (queue.length) {
        const { column, row } = queue.shift();
        const key = `${column},${row}`;
        if (visited.has(key) || !isLevel3Walkable(column, row)
            || isLevel3RouteFogTile(column, row, 'upper-right')) continue;
        visited.add(key);
        for (const [columnOffset, rowOffset] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            queue.push({ column: column + columnOffset, row: row + rowOffset });
        }
    }

    assert.equal(visited.has(`${level3Map.northCrossing.column},${level3Map.northCrossing.row}`), true);
});

test('route fog supports the lower, then upper and right transition', () => {
    assert.equal(shouldBlockLevel3RouteFog(1, 'lower'), true);
    assert.equal(shouldBlockLevel3RouteFog(3, 'upper-right'), true);
    assert.equal(shouldBlockLevel3RouteFog(4, 'upper-right'), true);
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

test('upper-right fog has two distinct visual groups', () => {
    assert.equal(level3RouteFogUpperRightLayout.length, 8);
    assert.ok(level3RouteFogUpperRightLayout.slice(0, 4).every(puff => puff.x >= 940 && puff.x <= 1010));
    assert.ok(level3RouteFogUpperRightLayout.slice(0, 4).every(puff => puff.y >= 350 && puff.y <= 465));
    assert.ok(level3RouteFogUpperRightLayout.slice(4).every(puff => puff.x >= 1050));
    assert.ok(level3RouteFogUpperRightLayout.slice(4).every(puff => puff.y >= 490 && puff.y <= 515));
    assert.deepEqual(level3RouteFogCameraTargets, {
        lower: { column: 24, row: 16 },
        upperRight: { column: 24, row: 12 },
    });
});
