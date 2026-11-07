import test from 'node:test';
import assert from 'node:assert/strict';
import {
    getWrappedCloudX,
    MOVING_CLOUD_DEPTH,
    movingCloudLayout,
} from '../../resources/js/game/world/MovingClouds.js';

test('shared atmosphere keeps a small fixed cloud layout for every level', () => {
    assert.equal(movingCloudLayout.length, 6);
    assert.ok(movingCloudLayout.every(([x, y, scale]) => (
        x >= 0 && y >= 0 && scale > 0
    )));
});

test('moving clouds wrap to the left after leaving the map', () => {
    assert.equal(getWrappedCloudX(1600, 1600), 1600);
    assert.equal(getWrappedCloudX(1751, 1600), -150);
});

test('clouds pass above the player but below Level 3 mission fog', () => {
    assert.ok(MOVING_CLOUD_DEPTH > 10);
    assert.ok(MOVING_CLOUD_DEPTH < 11);
});
