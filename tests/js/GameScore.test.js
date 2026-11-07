import test from 'node:test';
import assert from 'node:assert/strict';
import { CODE_ERROR_PENALTY, COLLISION_PENALTY, deductScore, getMistakePenalty, starsForScore, starsForFinish, badgeForScore, canFinishLevel, getLevelCompletionMessage, getLevelCompletionAchievementKey, isFirstLevelCompletion } from '../../resources/js/game/core/GameScore.js';

test('wrong code and blocked movement reduce score without dropping below zero', () => {
    assert.equal(deductScore(100, CODE_ERROR_PENALTY), 95);
    assert.equal(deductScore(95, COLLISION_PENALTY), 85);
    assert.equal(deductScore(4, COLLISION_PENALTY), 0);
});

test('training challenges encourage experiments without full HP penalties', () => {
    for (const levelNumber of [1, 2, 3]) {
        assert.equal(getMistakePenalty(levelNumber, 1, false), 0);
        assert.equal(getMistakePenalty(levelNumber, 3, true), 5);
    }
    assert.equal(getMistakePenalty(1, 4, false), 0);
    assert.equal(getMistakePenalty(1, 4, true), CODE_ERROR_PENALTY);
    assert.equal(getMistakePenalty(2, 4, false), CODE_ERROR_PENALTY);
    assert.equal(getMistakePenalty(2, 4, true), COLLISION_PENALTY);
    assert.equal(getMistakePenalty(3, 4, true), COLLISION_PENALTY);
});

test('taking more than the requested water in Level 1 follows training rules', () => {
    assert.equal(getMistakePenalty(1, 1, false, true), 0);
    assert.equal(deductScore(100, getMistakePenalty(1, 1, false, true)), 100);
    assert.equal(getMistakePenalty(1, 2, false, true), 0);
    assert.equal(getMistakePenalty(1, 1, false), 0);
    assert.equal(getMistakePenalty(2, 1, false, true), 0);
});

test('every completed level earns a badge, with quality determined only by score', () => {
    for (const [score, tier] of [[1, 'Tuntas'], [69, 'Tuntas'], [70, 'Perunggu'], [84, 'Perunggu'], [85, 'Perak'], [99, 'Perak'], [100, 'Emas']]) {
        assert.equal(badgeForScore(1, score).tier, tier);
    }
    assert.equal(badgeForScore(3, 10).title, 'Arsitek Logika Python');
});

test('each level has one completion achievement key for duplicate notification filtering', () => {
    assert.equal(getLevelCompletionAchievementKey(1), 'supply');
    assert.equal(getLevelCompletionAchievementKey(2), 'shield');
    assert.equal(getLevelCompletionAchievementKey(3), 'rescue');
    assert.equal(getLevelCompletionAchievementKey(4), null);
});

test('completion badge notification only appears before the level badge has been earned', () => {
    const earned = new Set(['supply']);

    assert.equal(isFirstLevelCompletion(1, earned), false);
    assert.equal(isFirstLevelCompletion(2, earned), true);
    assert.equal(isFirstLevelCompletion(4, earned), false);
});

test('FINISH requires every stage, with Level 1 completing without evaluation', () => {
    const success = { reachedFinish: true, missionSuccess: true };
    assert.equal(canFinishLevel(new Set([1, 2, 3]), 4, success), true);
    assert.equal(canFinishLevel(new Set([1, 3]), 4, success), false);
    assert.equal(canFinishLevel(new Set([1, 2, 3]), 4, { ...success, missionSuccess: false }), false);
    assert.equal(canFinishLevel(new Set([1, 2, 3]), 4, { ...success, reachedFinish: false }), false);
    // Level 1 dapat menyerahkan air di C3 lalu berjalan ke FINISH dalam satu Run.
    assert.equal(canFinishLevel(new Set([1, 2]), 3, success), true);
    assert.equal(canFinishLevel(new Set([1, 2]), 3, success, 2), false);
});

test('finish gives stars only after evaluation, at the exact percentage thresholds', () => {
    assert.equal(starsForScore(100, false), 0);
    assert.equal(starsForScore(69, true), 0);
    assert.equal(starsForScore(70, true), 1);
    assert.equal(starsForScore(84, true), 1);
    assert.equal(starsForScore(85, true), 2);
    assert.equal(starsForScore(99, true), 2);
    assert.equal(starsForScore(100, true), 3);
    assert.equal(starsForFinish(100, false), 2);
    assert.equal(starsForFinish(85, false), 2);
    assert.equal(starsForFinish(70, false), 1);
    assert.equal(starsForFinish(69, false), 0);
});

test('completed level feedback opens the next level even with zero stars', () => {
    assert.match(getLevelCompletionMessage(1, 0), /Level 2 terbuka/);
    assert.match(getLevelCompletionMessage(1, 0), /Tuntas/);
    assert.match(getLevelCompletionMessage(2, 100), /Level 3 terbuka/);
});

test('guest completion asks for an account before Level 2', () => {
    assert.match(getLevelCompletionMessage(1, 100, false), /Masuk atau buat akun/);
    assert.doesNotMatch(getLevelCompletionMessage(1, 100, false), /Level 2 terbuka/);
});
