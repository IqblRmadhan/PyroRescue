export const CODE_ERROR_PENALTY = 5;
export const COLLISION_PENALTY = 10;

export function getMistakePenalty(levelNumber, challengeNumber, collision = false) {
    const level = Number(levelNumber);
    const challenge = Number(challengeNumber);

    // Level 1 tidak memiliki evaluasi. Seluruh alurnya memakai aturan latihan.
    if (level === 1 || ([2, 3].includes(level) && challenge < 4)) {
        return collision ? CODE_ERROR_PENALTY : 0;
    }

    return collision ? COLLISION_PENALTY : CODE_ERROR_PENALTY;
}

export function deductScore(score, penalty) {
    return Math.max(0, Math.min(100, score - penalty));
}

export function starsForScore(score, evaluationComplete) {
    if (!evaluationComplete || score < 70) return 0;
    if (score < 85) return 1;
    if (score < 100) return 2;
    return 3;
}

export function starsForFinish(score, missionComplete) {
    const stars = starsForScore(score, true);
    return missionComplete ? stars : Math.min(2, stars);
}

export function badgeForScore(levelNumber, score) {
    const stars = starsForScore(score, true);
    return {
        title: { 1: 'Ahli Penugasan', 2: 'Ahli Perulangan', 3: 'Arsitek Logika Python' }[levelNumber],
        tier: ['Tuntas', 'Perunggu', 'Perak', 'Emas'][stars],
        style: ['complete', 'bronze', 'silver', 'gold'][stars],
    };
}

export function getLevelCompletionAchievementKey(levelNumber) {
    return { 1: 'supply', 2: 'shield', 3: 'rescue' }[Number(levelNumber)] ?? null;
}

export function isFirstLevelCompletion(levelNumber, earnedAchievementKeys) {
    const completionKey = getLevelCompletionAchievementKey(levelNumber);
    return Boolean(completionKey && !earnedAchievementKeys.has(completionKey));
}

export function getLevelCompletionMessage(levelNumber, score, hasAccount = true) {
    const tier = badgeForScore(levelNumber, score).tier;
    const outcome = levelNumber === 1 && !hasAccount
        ? 'Masuk atau buat akun untuk melanjutkan ke Level 2.'
        : levelNumber < 3 ? `Level ${levelNumber + 1} terbuka!` : 'Penyelamatan tuntas!';
    const completion = levelNumber === 1
        ? 'Semua challenge selesai dan FINISH tercapai.'
        : 'Semua challenge dan evaluasi selesai.';
    return `${completion} ${outcome} Lencana ${tier} diraih. Nilai hanya menentukan kualitas lencana.`;
}

export function canFinishLevel(completedChallenges, currentChallenge, outcome, levelNumber = 1) {
    const completedTraining = [1, 2, 3].every(number => completedChallenges.has(number)
        || (currentChallenge === number && outcome.missionSuccess));
    const evaluationReached = currentChallenge === 4 || (levelNumber === 1 && currentChallenge === 3);
    return completedTraining && evaluationReached && outcome.reachedFinish && outcome.missionSuccess;
}
