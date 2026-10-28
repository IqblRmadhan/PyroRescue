import test from 'node:test';
import assert from 'node:assert/strict';
import * as MissionCamera from '../../resources/js/game/world/MissionCamera.js';
import { level1Map } from '../../resources/js/game/levels/level1/Level1Map.js';
import { level2Map } from '../../resources/js/game/levels/level2/Level2Map.js';
import { level3Map } from '../../resources/js/game/levels/level3/Level3Map.js';

const { focusMissionTarget, getMissionCameraTarget, getOpeningMissionCameraTarget } = MissionCamera;
test('camera selects the next objective across all levels', () => {
    assert.deepEqual(getMissionCameraTarget(1, 2, {}), level1Map.post1Action);
    assert.deepEqual(getMissionCameraTarget(2, 3, {map:level2Map}), level2Map.fires[3].action);
    assert.deepEqual(getMissionCameraTarget(2, 1, {
        map: level2Map,
        definitions: { 1: { requiredWater: 2 } },
    }, { water: 0 }), level2Map.pump.action);
    assert.deepEqual(getMissionCameraTarget(2, 1, {
        map: level2Map,
        definitions: { 1: { requiredWater: 2 } },
    }, { water: 2 }), level2Map.pump.action);
    assert.deepEqual(getMissionCameraTarget(2, 1, {
        map: level2Map,
        definitions: { 1: { requiredWater: 2 } },
    }, { water: 6 }), level2Map.fires[1].action);
    assert.deepEqual(getMissionCameraTarget(2, 1, {
        map: level2Map,
        definitions: { 1: { requiredWater: 2 } },
    }, { water: 5, sprays: 1 }), level2Map.fires[1].action);
    assert.deepEqual(getMissionCameraTarget(2, 2, {
        map: level2Map,
        definitions: { 2: { requiredWater: 4 } },
    }, { water: 0, sprays: 0 }), level2Map.pump.action);
    assert.deepEqual(getMissionCameraTarget(2, 4, {
        map: level2Map,
        definitions: { 4: { requiredWater: 3 } },
    }, { water: 0 }), level2Map.evaluationPump.action);
    assert.deepEqual(getMissionCameraTarget(2, 3, {
        map: level2Map,
        definitions: { 3: { requiredWater: 3 } },
    }, { water: 0 }), level2Map.evaluationPump.action);
    assert.deepEqual(getMissionCameraTarget(2, 3, {
        map: level2Map,
        definitions: { 3: { requiredWater: 3 } },
    }, { water: 2, sprays: 1 }), level2Map.fires[3].action);
    assert.deepEqual(getMissionCameraTarget(2, 4, {
        map: level2Map,
        definitions: { 4: { requiredWater: 5 } },
    }, { water: 3, sprays: 2 }), level2Map.fires[4].action);
    assert.deepEqual(getMissionCameraTarget(2, 4, {
        map: level2Map,
        definitions: { 4: { requiredWater: 5 } },
    }, { water: 0, fireOut: true }), level2Map.finish);
    assert.deepEqual(getMissionCameraTarget(3, 1, {activeStep:{target:level3Map.post}}), level3Map.post);
});

test('Level 3 opening camera points to the evacuation post before the first guide', () => {
    const freshScene = {
        map: level3Map,
        mission: { step: 0 },
        activeStep: { target: level3Map.post },
    };
    assert.deepEqual(getOpeningMissionCameraTarget(3, 1, freshScene), level3Map.post);

    const resumedTarget = level3Map.pump.action;
    const resumedScene = {
        map: level3Map,
        mission: { step: 1 },
        activeStep: { target: resumedTarget },
    };
    assert.deepEqual(getOpeningMissionCameraTarget(3, 1, resumedScene), resumedTarget);
    assert.equal(getOpeningMissionCameraTarget(2, 1, resumedScene), null);
});

test('camera focuses the fire only when the Level 2 water target is reached', () => {
    const { shouldFocusLevel2ObjectiveAfterWaterChange } = MissionCamera;
    assert.equal(typeof shouldFocusLevel2ObjectiveAfterWaterChange, 'function');
    if (!shouldFocusLevel2ObjectiveAfterWaterChange) return;

    assert.equal(shouldFocusLevel2ObjectiveAfterWaterChange(1, 0, 2), false);
    assert.equal(shouldFocusLevel2ObjectiveAfterWaterChange(1, 2, 6), true);
    assert.equal(shouldFocusLevel2ObjectiveAfterWaterChange(3, 0, 3), true);
    assert.equal(shouldFocusLevel2ObjectiveAfterWaterChange(2, 0, 4, 0), true);
    assert.equal(shouldFocusLevel2ObjectiveAfterWaterChange(3, 1, 2, 1), true);
    assert.equal(shouldFocusLevel2ObjectiveAfterWaterChange(4, 2, 3, 2), true);
});
test('camera supports a shorter automatic hold before returning to the player', () => {
    const calls=[];
    const labelVisibility = [];
    const delayedCallbacks = [];
    let completed = false;
    const player = { x: 220, y: 460 };
    const scene = {
        player,
        missionLabels: [
            {
                target: { column: 34, row: 18 },
                label: { container: { setVisible(visible) { labelVisibility.push(['target', visible]); } } },
            },
            {
                target: { column: 7, row: 18 },
                label: { container: { setVisible(visible) { labelVisibility.push(['other', visible]); } } },
            },
        ],
        cameras: { main: {
            stopFollow() { calls.push('stop'); },
            pan(...args) { calls.push(args); },
            panEffect: { reset() { calls.push('reset'); } },
            startFollow(...args) { calls.push(['follow', ...args]); },
        } },
        time: { delayedCall(delay, callback) {
            calls.push(['delay', delay]);
            delayedCallbacks.push(callback);
            return { remove() {} };
        } },
    };

    focusMissionTarget(scene,{column:34,row:18},false,() => { completed = true; },1400);
    assert.equal(calls[0],'stop');
    assert.equal(calls[1], 'reset');
    assert.deepEqual(calls[2],[1380,740,850,'Sine.easeInOut',true]);
    assert.deepEqual(calls[3], ['delay', 2250]);
    assert.deepEqual(labelVisibility, [['target', true], ['other', false]]);
    assert.equal(scene.missionCameraActive, true);

    delayedCallbacks.shift()();
    assert.deepEqual(labelVisibility.slice(-2), [['target', false], ['other', false]]);
    assert.equal(calls[4], 'reset');
    assert.deepEqual(calls[5], [220, 460, 850, 'Sine.easeInOut', true]);
    assert.deepEqual(calls[6], ['delay', 850]);
    delayedCallbacks.shift()();
    assert.deepEqual(calls[7], ['follow', player, true, 0.09, 0.09]);
    assert.equal(scene.missionCameraActive, false);
    assert.equal(completed, true);

    focusMissionTarget(scene,{column:7,row:18},true);
    assert.equal(calls[10][2],0);
});
