import test from 'node:test';
import assert from 'node:assert/strict';
import CodeValidator from '../../resources/js/game/core/CodeValidator.js';
import { getDebugAnswer } from '../../resources/js/game/core/DebugAnswers.js';
import { validateLevel3Behavior } from '../../resources/js/game/levels/level3/Level3Validator.js';

const validator = new CodeValidator();

test('admin answers for Level 1 and 2 pass their code validators', () => {
    for (const challenge of [1, 2, 3]) {
        const answer = getDebugAnswer(1, challenge, { [(['atPump', 'atPost1', 'atPost2'][challenge - 1])]: true });
        const result = validator.validateVariable(answer, 3, challenge);
        assert.equal(result.syntaxValid && result.conceptValid, true, `Level 1 challenge ${challenge}: ${result.message}`);
    }
    const finish = validator.validateVariable(getDebugAnswer(1, 4), 5, 4);
    assert.equal(finish.syntaxValid && finish.conceptValid, true, finish.message);
    const requirements = [0, 2, 4, 3, 5];
    for (const challenge of [1, 2, 3, 4]) {
        const answer = getDebugAnswer(2, challenge, { atFire: true });
        const result = validator.validateLoop(answer, requirements[challenge], challenge);
        assert.equal(result.syntaxValid && result.conceptValid && result.missionSuccess, true,
            `Level 2 challenge ${challenge}: ${result.message}`);
    }
});

test('admin answers for Level 3 match every code step and evaluation behavior', () => {
    const behaviors = {
        '1:2': 'route', '1:4': 'rescue',
        '2:1': 'water', '2:3': 'water', '2:4': 'nested',
        '3:1': 'routeHorizontal', '3:2': 'habitat', '4:1': 'evaluation',
    };
    for (const [key, behavior] of Object.entries(behaviors)) {
        const [challenge, step] = key.split(':').map(Number);
        const answer = getDebugAnswer(3, challenge, { atObjective: true, step });
        if (challenge === 4) assert.doesNotMatch(answer, /jalur_aman/);
        const parsed = validator.validateConditional(answer, 4, challenge);
        assert.equal(parsed.syntaxValid, true, `${key}: ${parsed.message}`);
        const result = validateLevel3Behavior(parsed.actions.commands, behavior);
        assert.equal(result.valid, true, `${key}: ${result.message}`);
    }
});

test('answer button has no code to fill during travel', () => {
    assert.equal(getDebugAnswer(1, 1, {}), null);
    assert.equal(getDebugAnswer(2, 2, {}), null);
    assert.equal(getDebugAnswer(3, 1, { step: 0, atObjective: true }), null);
});
