import test from 'node:test';
import assert from 'node:assert/strict';
import {
    level1SequenceStarterCode,
    level1SequenceTutorialSteps,
    level1TutorialSteps,
    level2TutorialSteps,
    level3TutorialSteps,
} from '../../resources/js/game/levels/level1/Level1Tutorial.js';

test('opening tutorial teaches movement sequences before the first mission', () => {
    assert.equal(level1SequenceTutorialSteps.length, 3);
    assert.equal(level1SequenceTutorialSteps[0].mapFocus, 'water');
    assert.equal(level1SequenceTutorialSteps[1].target, '#code-editor');
    assert.equal(level1SequenceStarterCode, 'atas(...)\nkanan(...)');
    assert.match(level1SequenceTutorialSteps[1].text, /atas\(\.\.\.\).*kanan\(\.\.\.\)/s);
    assert.doesNotMatch(level1SequenceTutorialSteps[1].text, /lalu atas\(\.\.\.\)/);
    assert.equal(level1SequenceTutorialSteps[2].target, '.game-buttons');
    assert.match(level1SequenceTutorialSteps[2].nextLabel, /coba/i);
});

test('full help remains available after onboarding', () => {
    assert.ok(level1TutorialSteps.length > level1SequenceTutorialSteps.length);
    assert.ok(level1TutorialSteps.some(step => step.target === '.game-hud'));
    assert.ok(level1TutorialSteps.some(step => step.mapFocus === 'finish'));
});

test('every level tutorial clearly lists the four movement commands', () => {
    for (const steps of [level1TutorialSteps, level2TutorialSteps, level3TutorialSteps]) {
        const movement = steps.find(step => step.commands);
        assert.deepEqual(movement.commands.map(([command]) => command), [
            'atas(angka)', 'bawah(angka)', 'kiri(angka)', 'kanan(angka)',
        ]);
    }
});
