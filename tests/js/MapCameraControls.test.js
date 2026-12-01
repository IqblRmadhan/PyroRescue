import test from 'node:test';
import assert from 'node:assert/strict';
import {
    clampMapZoom,
    enableMapCameraControls,
    followMapPlayer,
    getDefaultMapZoom,
    getMinimumMapZoom,
    isMapPanGesture,
    MAP_CAMERA_FOLLOW_LERP,
    MAP_CAMERA_ZOOM,
    stabilizeMapCamera,
} from '../../resources/js/game/world/MapCameraControls.js';

test('zoom-out limit adapts to viewport without forcing a close mobile view', () => {
    const zoom = getMinimumMapZoom(1050, 760, 1360, 1200);

    assert.equal(zoom, 1050 / 1360);
    assert.ok(1360 * zoom >= 1050);
    assert.ok(1200 * zoom >= 760);
});

test('zoom-out limit covers a tall viewport and scales up only as needed', () => {
    assert.equal(getMinimumMapZoom(500, 900, 1360, 1200), 0.75);
    assert.equal(getMinimumMapZoom(1500, 760, 1360, 1200), 1500 / 1360);
});

test('mobile viewport starts zoomed out and desktop keeps its established default', () => {
    assert.equal(getDefaultMapZoom(390), 0.75);
    assert.equal(getDefaultMapZoom(800), 1.15);
    assert.equal(clampMapZoom(0.1, 390, 240, 1360, 1200), 0.45);
    assert.equal(clampMapZoom(4, 390, 240, 1360, 1200), 2.5);
});

test('map panning has no leftover Shift-drag debug mode', () => {
    assert.equal(isMapPanGesture({ button: 0, isPrimary: true, shiftKey: false, ctrlKey: false, metaKey: false }), true);
    assert.equal(isMapPanGesture({ button: 0, isPrimary: true, shiftKey: true, ctrlKey: false, metaKey: false }), true);
    assert.equal(isMapPanGesture({ button: 0, isPrimary: false, pointerType: 'touch' }), true);
});

test('two-finger pinch adjusts the map camera without zoom buttons', () => {
    const canvasListeners = new Map();
    const canvas = {
        style: {},
        getBoundingClientRect() { return { left: 0, top: 0, width: 390, height: 240 }; },
        addEventListener(type, callback) { canvasListeners.set(type, callback); },
        removeEventListener() {},
        setPointerCapture() {},
        hasPointerCapture() { return false; },
    };
    const camera = {
        width: 390, height: 240, x: 0, y: 0, zoom: 1.15, scrollX: 0, scrollY: 0,
        stopFollow() {},
        setBounds() {},
        setZoom(zoom) { this.zoom = zoom; },
        setScroll(x, y) { this.scrollX = x; this.scrollY = y; },
        clampX(value) { return value; },
        clampY(value) { return value; },
    };
    let shutdown;
    const scene = {
        cameras: { main: camera },
        game: { canvas },
        scale: {
            width: 390, height: 240,
            on() {},
            off() {},
        },
        events: { once(_event, callback) { shutdown = callback; } },
    };

    enableMapCameraControls(scene, { width: 1360, height: 1200 });
    assert.equal(camera.zoom, 0.75);

    canvasListeners.get('pointerdown')({
        button: 0, pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: 100, clientY: 100,
    });
    canvasListeners.get('pointerdown')({
        button: 0, pointerId: 2, pointerType: 'touch', isPrimary: false, clientX: 200, clientY: 100,
    });
    canvasListeners.get('pointermove')({
        pointerId: 2, pointerType: 'touch', clientX: 250, clientY: 100,
    });
    assert.equal(camera.zoom, 1.125);

    shutdown();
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

test('camera is stabilized after story layout finishes', () => {
    const calls = [];
    const camera = {
        panEffect: { reset() { calls.push(['reset-pan']); } },
        stopFollow() { calls.push(['stop']); },
        setBounds(...args) { calls.push(['bounds', ...args]); },
        setZoom(...args) { calls.push(['zoom', ...args]); },
        setRoundPixels(...args) { calls.push(['pixels', ...args]); },
        startFollow(...args) { calls.push(['follow', ...args]); },
        centerOn(...args) { calls.push(['center', ...args]); },
    };
    const returnEvent = { remove(value) { calls.push(['remove-return', value]); } };
    const followEvent = { remove(value) { calls.push(['remove-follow', value]); } };
    const scene = {
        map: { width: 1360, height: 1200 },
        player: { x: 240, y: 360 },
        cameras: { main: camera },
        missionCameraReturnEvent: returnEvent,
        missionCameraFollowEvent: followEvent,
        missionCameraFocusToken: {},
        missionCameraActive: true,
    };

    assert.equal(stabilizeMapCamera(scene), camera);
    assert.equal(scene.missionCameraActive, false);
    assert.equal(scene.missionCameraFocusToken, null);
    assert.equal(scene.missionCameraReturnEvent, null);
    assert.equal(scene.missionCameraFollowEvent, null);
    assert.deepEqual(calls, [
        ['remove-return', false],
        ['remove-follow', false],
        ['reset-pan'],
        ['stop'],
        ['bounds', 0, 0, 1360, 1200],
        ['zoom', 1.15],
        ['pixels', true],
        ['follow', scene.player, true, 0.09, 0.09],
        ['center', 240, 360],
    ]);
});
