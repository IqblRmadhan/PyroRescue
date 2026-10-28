import test from 'node:test';
import assert from 'node:assert/strict';
import {
    getBekantanHomeAppearance,
    getBekantanRescuedAppearance,
} from '../../resources/js/game/levels/level3/Level3BekantanAppearance.js';
import { level3Map } from '../../resources/js/game/levels/level3/Level3Map.js';

test('bekantan home appearance preserves configured flipX', () => {
    assert.deepEqual(
        getBekantanHomeAppearance({ x: 1290, y: 481, size: 34, flipX: true }),
        { x: 1290, y: 481, size: 34, flipX: true },
    );
});

test('bekantan without flipX keeps the normal orientation', () => {
    assert.deepEqual(
        getBekantanHomeAppearance({ x: 1005, y: 1055, size: 34 }),
        { x: 1005, y: 1055, size: 34, flipX: false },
    );
});

test('rescued bekantan use their configured post positions and one consistent size', () => {
    assert.deepEqual(getBekantanRescuedAppearance(level3Map.bekantan[1]), {
        x: 630, y: 473, size: 22, flipX: true,
    });
    assert.deepEqual(getBekantanRescuedAppearance(level3Map.bekantan[2]), {
        x: 735, y: 468, size: 22, flipX: true,
    });
    assert.deepEqual(getBekantanRescuedAppearance(level3Map.bekantan[4]), {
        x: 640, y: 546, size: 22, flipX: false,
    });
});
