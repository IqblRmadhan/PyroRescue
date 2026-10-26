import test from 'node:test';
import assert from 'node:assert/strict';
import {
    followMapPlayer,
    getMinimumMapZoom,
    isMapPanGesture,
    MAP_CAMERA_FOLLOW_LERP,
    MAP_CAMERA_ZOOM,
} from '../../resources/js/game/MapCameraControls.js';

test('zoom-out limit keeps a wide map filling the game viewport', () => {
    const zoom = getMinimumMapZoom(1050, 760, 1360, 1200);

    assert.equal(zoom, 0.82);
    assert.ok(1360 * zoom >= 1050);
    assert.ok(1200 * zoom >= 760);
});

test('zoom-out limit covers a tall viewport and scales up only as needed', () => {
    assert.equal(getMinimumMapZoom(500, 900, 1360, 1200), 0.82);
    assert.equal(getMinimumMapZoom(1500, 760, 1360, 1200), 1500 / 1360);
});

test('map panning has no leftover Shift-drag debug mode', () => {
    assert.equal(isMapPanGesture({ button: 0, isPrimary: true, shiftKey: false, ctrlKey: false, metaKey: false }), true);
    assert.equal(isMapPanGesture({ button: 0, isPrimary: true, shiftKey: true, ctrlKey: false, metaKey: false }), true);
});

test('all levels use the same camera zoom and follow behavior', () => {
    const calls = [];
    const camera = {
        startFollow(...args) { calls.push(['follow', ...args]); },
        centerOn(...args) { calls.push(['center', ...args]); },
    };
    const scene = { player: { x: 1, y: 2 }, cameras: { main: camera } };

    assert.equal(MAP_CAMERA_ZOOM, 1.15);
    assert.equal(MAP_CAMERA_FOLLOW_LERP, 0.09);
    assert.equal(followMapPlayer(scene, { x: 80, y: 120 }), camera);
    assert.deepEqual(calls, [
        ['follow', scene.player, true, 0.09, 0.09],
        ['center', 80, 120],
    ]);
});
