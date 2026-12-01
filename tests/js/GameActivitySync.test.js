import test from 'node:test';
import assert from 'node:assert/strict';
import GameActivitySync from '../../resources/js/game/core/GameActivitySync.js';

test('game activity batches active time, runs, mistakes, and hints', async () => {
    const requests = [];
    const sync = new GameActivitySync({
        url: '/progress/activity', token: 'token', level: 2,
        fetcher: async (_url, options) => {
            requests.push(JSON.parse(options.body));
            return { ok: true };
        },
    });

    sync.addActiveSeconds(15.9);
    sync.recordRun();
    sync.recordRun();
    sync.recordMistake();
    sync.recordHint();

    assert.equal(await sync.flush(), true);
    assert.deepEqual(requests, [{
        level: 2, active_seconds: 15, run_attempts: 2, mistakes: 1, hints: 1,
    }]);
    assert.equal(sync.hasPending(), false);
});

test('failed activity requests remain pending for retry', async () => {
    let succeeds = false;
    const sync = new GameActivitySync({
        url: '/progress/activity', token: 'token', level: 1,
        fetcher: async () => ({ ok: succeeds }),
    });
    sync.recordMistake();

    assert.equal(await sync.flush(), false);
    assert.equal(sync.hasPending(), true);
    succeeds = true;
    assert.equal(await sync.flush(), true);
    assert.equal(sync.hasPending(), false);
});
