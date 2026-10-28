import test from 'node:test';
import assert from 'node:assert/strict';
import { skipLevel3Mission } from '../../resources/js/game/levels/level3/Level3Debug.js';
import { Level3Mission } from '../../resources/js/game/levels/level3/Level3Mission.js';

function skipChallenge(mission) {
    let result;
    do result = skipLevel3Mission(mission);
    while (!result.challengeComplete);
}

test('Level 3 debug skip applies the world result of every training challenge', () => {
    const first = new Level3Mission(1);
    skipChallenge(first);
    assert.equal(first.water, 2);
    assert.equal(first.sprays[1], 2);
    assert.deepEqual(first.rescued, [1]);

    const second = new Level3Mission(2);
    skipChallenge(second);
    assert.equal(second.water, 2);
    assert.equal(second.sprays[2], 3);
    assert.deepEqual(second.rescued, [1, 2]);

    const third = new Level3Mission(3);
    skipChallenge(third);
    assert.equal(third.water, 5);
    assert.deepEqual({ column: third.column, row: third.row }, { column: 19, row: 5 });
    assert.deepEqual(third.rescued, [1, 2]);
});

test('Level 3 debug skip completes evaluation, delivery, and finish in order', () => {
    const mission = new Level3Mission(4);
    skipChallenge(mission);

    assert.equal(mission.evaluationPassed, true);
    assert.equal(mission.sprays[4], 4);
    assert.deepEqual(mission.rescued, [1, 2, 4]);
    assert.equal(mission.canFinish(), true);
    assert.deepEqual({ column: mission.column, row: mission.row }, { column: 34, row: 18 });
});

test('Level 3 debug skip advances only one sub-mission per click', () => {
    const mission = new Level3Mission(1);
    const result = skipLevel3Mission(mission);

    assert.equal(result.challengeComplete, false);
    assert.equal(result.skippedStep, 'Menuju Pos Evakuasi');
    assert.equal(mission.step, 1);
});
