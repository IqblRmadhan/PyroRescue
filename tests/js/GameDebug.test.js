import test from 'node:test';
import assert from 'node:assert/strict';
import { skipLevel1Mission, skipLevel2Mission } from '../../resources/js/game/core/GameDebug.js';
import { level1Map } from '../../resources/js/game/levels/level1/Level1Map.js';
import { level2Map } from '../../resources/js/game/levels/level2/Level2Map.js';

function skipChallenge(skip, state) {
    let result;
    do result = skip(state);
    while (!result.challengeComplete);
}

test('Level 1 debug advances one objective at a time and applies its world result', () => {
    const state = { challengeNumber: 1, playerColumn: 0, playerRow: 0, water: 0 };
    const first = skipLevel1Mission(state);
    assert.equal(first.challengeComplete, false);
    assert.deepEqual(
        { column: state.playerColumn, row: state.playerRow },
        level1Map.waterAction,
    );

    const second = skipLevel1Mission(state);
    assert.equal(second.challengeComplete, true);
    assert.equal(state.water, 3);
});

test('Level 1 debug completes delivery and evaluation states', () => {
    const delivery = {
        challengeNumber: 3,
        playerColumn: level1Map.post1Action.column,
        playerRow: level1Map.post1Action.row,
        water: 5,
        postWater: 0,
        hasDeliveredWater: false,
    };
    skipChallenge(skipLevel1Mission, delivery);
    assert.equal(delivery.water, 0);
    assert.equal(delivery.postWater, 5);
    assert.equal(delivery.hasDeliveredWater, true);

    const evaluation = { challengeNumber: 4, playerColumn: 0, playerRow: 0 };
    skipChallenge(skipLevel1Mission, evaluation);
    assert.deepEqual(
        { column: evaluation.playerColumn, row: evaluation.playerRow },
        level1Map.finish,
    );
});

test('Level 2 debug visits the pump and fire before completing a challenge', () => {
    const state = {
        challengeNumber: 1,
        playerColumn: level2Map.start.column,
        playerRow: level2Map.start.row,
        water: 0,
        sprays: 0,
    };
    assert.equal(skipLevel2Mission(state).challengeComplete, false);
    assert.deepEqual(
        { column: state.playerColumn, row: state.playerRow },
        level2Map.pump.action,
    );
    assert.equal(skipLevel2Mission(state).challengeComplete, false);
    assert.equal(state.water, 6);
    assert.equal(skipLevel2Mission(state).challengeComplete, false);
    assert.deepEqual(
        { column: state.playerColumn, row: state.playerRow },
        level2Map.fires[1].action,
    );
    assert.equal(skipLevel2Mission(state).challengeComplete, true);
    assert.equal(state.sprays, 2);
    assert.equal(state.water, 4);
});

test('Level 2 evaluation ends at FINISH after the final fire is out', () => {
    const state = {
        challengeNumber: 4,
        playerColumn: level2Map.evaluationStart.column,
        playerRow: level2Map.evaluationStart.row,
        water: 0,
        sprays: 0,
    };
    skipChallenge(skipLevel2Mission, state);
    assert.equal(state.sprays, 5);
    assert.deepEqual(
        { column: state.playerColumn, row: state.playerRow },
        level2Map.finish,
    );
});
