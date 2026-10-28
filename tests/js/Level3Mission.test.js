import test from 'node:test';
import assert from 'node:assert/strict';
import {
    Level3Mission,
    canRescueLevel3Bekantan,
} from '../../resources/js/game/levels/level3/Level3Mission.js';

test('first bekantan can be rescued after taking the alternate route', () => {
    assert.equal(canRescueLevel3Bekantan('rescue', { api_padam: true, jalur_aman: false }), true);
    assert.equal(canRescueLevel3Bekantan('rescue', { api_padam: false, jalur_aman: false }), false);
    assert.equal(canRescueLevel3Bekantan('habitat', { api_padam: true, jalur_aman: false }), false);
});

test('checkpoint reset preserves previous rescues and current sub-mission resources', () => {
    const mission = new Level3Mission(2);
    assert.deepEqual(mission.rescued, [1]);
    assert.equal(mission.water, 2);
    mission.step = 3;
    mission.water = 5;
    mission.saveCheckpoint();
    mission.water = 1;
    mission.sprays[2] = 2;
    mission.restoreCheckpoint();
    assert.equal(mission.step, 3);
    assert.equal(mission.water, 5);
    assert.equal(mission.sprays[2], 0);
    assert.deepEqual(mission.rescued, [1]);
});

test('rescue is counted only at the post and evaluation needs all three animals', () => {
    const mission = new Level3Mission(4);
    mission.sprays[4] = 4;
    mission.following = 4;
    mission.evaluationPassed = true;
    assert.equal(mission.canFinish(), false);
    mission.deliver();
    assert.deepEqual(mission.rescued, [1, 2, 4]);
    assert.equal(mission.canFinish(), true);
    mission.deliver();
    assert.equal(mission.rescued.length, 3);
});

test('Challenge 3 never starts with the last animal rescued or final fire extinguished', () => {
    const mission = new Level3Mission(3);
    assert.equal(mission.fireNumber, 4);
    assert.equal(mission.sprays[4], 0);
    assert.equal(mission.water, 2);
    assert.deepEqual(mission.rescued, [1, 2]);
    assert.equal(mission.world.api_padam, false);
    assert.equal(mission.world.jalur_aman, true);
});

test('live route decisions demonstrate False in Challenge 1 and True in Challenge 3', () => {
    assert.equal(new Level3Mission(1).world.jalur_aman, false);
    assert.equal(new Level3Mission(3).world.jalur_aman, true);
    assert.equal(new Level3Mission(1, { routeSafe: true }).world.jalur_aman, false);
    assert.equal(new Level3Mission(3, { routeSafe: false }).world.jalur_aman, true);
});

test('Challenge 3 exposes separate upper and left route conditions', () => {
    const mission = new Level3Mission(3);
    assert.equal(mission.world.jalur_atas_aman, false);
    assert.equal(mission.world.jalur_kiri_aman, true);
});
