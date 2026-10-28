import test from 'node:test';
import assert from 'node:assert/strict';
import {
    getWaterSprayGeometry,
    getWaterSprayNozzlePosition,
    getWaterSprayPathPoint,
    getWaterSprayPoint,
    getWaterSprayWindow,
} from '../../resources/js/game/world/WaterSprayEffect.js';

test('water exits from the nozzle position for every aiming direction', () => {
    const player = { x: 100, y: 100 };
    assert.deepEqual(getWaterSprayNozzlePosition(player, 'east'), { x: 130, y: 72 });
    assert.deepEqual(getWaterSprayNozzlePosition(player, 'south-east'), { x: 126, y: 84 });
    assert.deepEqual(getWaterSprayNozzlePosition(player, 'north-west'), { x: 73, y: 63 });
});

test('water travels straight first before curving toward the fire', () => {
    const geometry = getWaterSprayGeometry({ x: 10, y: 30 }, { x: 110, y: 80 }, 'east');
    const straightMiddle = getWaterSprayPathPoint(geometry, geometry.straightRatio / 2);
    const curveMiddle = getWaterSprayPathPoint(
        geometry,
        geometry.straightRatio + (1 - geometry.straightRatio) / 2,
    );

    assert.deepEqual(getWaterSprayPoint(geometry.start, geometry.control, geometry.end, 0), geometry.start);
    assert.deepEqual(getWaterSprayPathPoint(geometry, 1), geometry.end);
    assert.equal(straightMiddle.y, 30);
    assert.ok(straightMiddle.x > geometry.start.x);
    assert.ok(curveMiddle.y > straightMiddle.y);
});

test('water stream grows from the hose and retracts before disappearing', () => {
    assert.deepEqual(getWaterSprayWindow(0), { head: 0, tail: 0 });
    assert.deepEqual(getWaterSprayWindow(0.32), { head: 1, tail: 0 });
    assert.deepEqual(getWaterSprayWindow(0.76), { head: 1, tail: 0 });
    assert.deepEqual(getWaterSprayWindow(1), { head: 1, tail: 1 });
});
