import test from 'node:test';
import assert from 'node:assert/strict';
import {
    debugStoryDisabledKey,
    getDebugStoryButtonPresentation,
    readDebugStoryDisabled,
    setDebugStoryDisabled,
} from '../../resources/js/game/ui/DebugStoryPreference.js';

function createStorage() {
    const values = new Map();
    return {
        getItem(key) { return values.get(key) ?? null; },
        setItem(key, value) { values.set(key, String(value)); },
    };
}

test('admin story preference persists across page loads', () => {
    const storage = createStorage();
    assert.equal(readDebugStoryDisabled(storage), false);
    assert.equal(setDebugStoryDisabled(true, storage), true);
    assert.equal(storage.getItem(debugStoryDisabledKey), 'true');
    assert.equal(readDebugStoryDisabled(storage), true);
    setDebugStoryDisabled(false, storage);
    assert.equal(readDebugStoryDisabled(storage), false);
});

test('debug story button explains the action available to admin', () => {
    assert.equal(getDebugStoryButtonPresentation(false).label, 'Nonaktifkan Cerita');
    assert.equal(getDebugStoryButtonPresentation(true).label, 'Aktifkan Cerita');
    assert.equal(getDebugStoryButtonPresentation(true).pressed, true);
});
