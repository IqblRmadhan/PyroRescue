import test from 'node:test';
import assert from 'node:assert/strict';
import { getFirePipStates } from '../../resources/js/game/ui/FireStatusHud.js';

test('fire pips turn off from left to right after each successful spray', () => {
    assert.deepEqual(getFirePipStates(0, 3), [true, true, true]);
    assert.deepEqual(getFirePipStates(1, 3), [false, true, true]);
    assert.deepEqual(getFirePipStates(3, 3), [false, false, false]);
});

test('fire pips clamp invalid progress to the mission requirement', () => {
    assert.deepEqual(getFirePipStates(-2, 2), [true, true]);
    assert.deepEqual(getFirePipStates(8, 2), [false, false]);
    assert.deepEqual(getFirePipStates(1, 0), []);
});
