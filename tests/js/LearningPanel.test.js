import test from 'node:test';
import assert from 'node:assert/strict';
import LearningPanel from '../../resources/js/game/ui/LearningPanel.js';
import level1Challenges from '../../resources/js/game/levels/level1/Level1Challenges.js';
import level2Challenges from '../../resources/js/game/levels/level2/Level2Challenges.js';
import level3Challenges from '../../resources/js/game/levels/level3/Level3Challenges.js';

function renderLesson(challenges, challengeNumber) {
    const fields = new Map();
    const root = {
        querySelector(selector) {
            if (!fields.has(selector)) fields.set(selector, { textContent: '' });
            return fields.get(selector);
        },
        querySelectorAll() { return []; },
    };
    new LearningPanel(root, challenges).setChallenge(challengeNumber);
    return Object.fromEntries([...fields].map(([key, field]) => [key, field.textContent]));
}

function createClickablePanel(challenges) {
    const fields = new Map();
    const steps = [1, 2, 3].map((number) => ({
        dataset: { lessonStep: String(number) },
        attributes: new Map(),
        addEventListener(event, callback) { this[event] = callback; },
        setAttribute(name, value) { this.attributes.set(name, value); },
        removeAttribute(name) { this.attributes.delete(name); },
    }));
    const root = {
        querySelector(selector) {
            if (!fields.has(selector)) fields.set(selector, { textContent: '' });
            return fields.get(selector);
        },
        querySelectorAll() { return steps; },
    };

    return { fields, panel: new LearningPanel(root, challenges), steps };
}

test('Level 1 evaluation shows its own FINISH explanation', () => {
    const lesson = renderLesson(level1Challenges, 4);
    assert.match(lesson['#lesson-title'], /FINISH/);
    assert.match(lesson['#lesson-explanation'], /perintah gerak/);
});

test('other evaluations keep the previous learning material when no evaluation lesson exists', () => {
    const lesson = renderLesson(level2Challenges, 4);
    assert.equal(lesson['#lesson-explanation'], level2Challenges[3].lesson);
    assert.equal(lesson['#lesson-code'], level2Challenges[3].example);
});

test('lesson step buttons switch the visible material and active state', () => {
    const { fields, panel, steps } = createClickablePanel(level1Challenges);
    panel.setChallenge(1);

    steps[1].click();

    assert.equal(fields.get('#lesson-title').textContent, level1Challenges[2].lessonTitle);
    assert.equal(fields.get('#lesson-code').textContent, level1Challenges[2].example);
    assert.equal(steps[1].attributes.get('aria-current'), 'step');
    assert.equal(steps[0].attributes.has('aria-current'), false);
});

test('Level 2 and Level 3 lesson buttons can open every learning topic', () => {
    for (const challenges of [level2Challenges, level3Challenges]) {
        const { fields, panel, steps } = createClickablePanel(challenges);
        panel.setChallenge(1);

        for (const [index, step] of steps.entries()) {
            step.click();
            const lessonNumber = index + 1;
            assert.equal(
                fields.get('#lesson-title').textContent,
                challenges[lessonNumber].lessonTitle ?? challenges[lessonNumber].title,
            );
            assert.equal(fields.get('#lesson-code').textContent, challenges[lessonNumber].example);
            assert.equal(step.attributes.get('aria-current'), 'step');
        }
    }
});
