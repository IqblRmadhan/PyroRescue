import Phaser from 'phaser';
import ProgressSync from './core/ProgressSync.js';
import GameActivitySync from './core/GameActivitySync.js';
import CodeAutocomplete, { createLevel1Suggestions, createLevel2Suggestions, createLevel3Suggestions } from './ui/CodeAutocomplete.js';
import CodeValidator from './core/CodeValidator.js';
import { isDebugInteractionTarget } from './world/DebugTeleport.js';
import { getDebugAnswer } from './core/DebugAnswers.js';
import Level1Scene from './scenes/Level1Scene.js';
import LearningPanel from './ui/LearningPanel.js';
import level1Challenges from './levels/level1/Level1Challenges.js';
import { getChallengeStarterCode } from './core/ChallengeStarterCode.js';
import { renderGuideMessage } from './ui/GuideMessage.js';
import level2Challenges, {
    getLevel2WaterCapacity,
    isLevel2WaterTargetComplete,
    needsLevel2Water,
} from './levels/level2/Level2Challenges.js';
import Level2Scene from './scenes/Level2Scene.js';
import Level3Scene from './scenes/Level3Scene.js';
import { shouldRevealLevel3ObservedFire } from './levels/level3/Level3ObservationSmoke.js';
import level3Challenges, { getLevel3Hints, getLevel3WaterTarget } from './levels/level3/Level3Challenges.js';
import {
    focusMissionTarget,
    getMissionCameraTarget,
    getOpeningMissionCameraTarget,
    shouldFocusLevel2ObjectiveAfterWaterChange,
} from './world/MissionCamera.js';
import { stabilizeMapCamera } from './world/MapCameraControls.js';
import { renderFireStatus } from './ui/FireStatusHud.js';
import { gameAudio, initGameAudioControls } from './audio/GameAudio.js';
import { shouldPlayTargetCue, playCollisionFeedback } from './core/GameFeedback.js';
import {
    getChallengeBridge,
    getGuideInstruction,
    getGuidePresentation,
    canOpenMissionCheck,
    explainExecutedCommands,
    GuideDialogue,
} from './core/MissionGuide.js';
import {
    Level1Tutorial,
    level1SequenceStarterCode,
    level1TutorialSteps,
    level2TutorialSteps,
    level3TutorialSteps,
} from './levels/level1/Level1Tutorial.js';
import {
    deductScore,
    getMistakePenalty,
    starsForFinish,
    badgeForScore,
    canFinishLevel,
    getLevelCompletionMessage,
    getLevelCompletionAchievementKey,
    isFirstLevelCompletion,
} from './core/GameScore.js';
import {
    getDebugStoryButtonPresentation,
    readDebugStoryDisabled,
    setDebugStoryDisabled,
} from './ui/DebugStoryPreference.js';

// 1. Ambil elemen halaman dan siapkan data challenge yang sedang dimainkan.
const validator = new CodeValidator();
const levelNumber = Number(document.getElementById('game-container').dataset.level);
const isLevel2 = levelNumber === 2;
const isLevel3 = levelNumber === 3;
const hasEvaluation = levelNumber > 1;
const challengeDefinitions = isLevel3 ? level3Challenges : isLevel2 ? level2Challenges : level1Challenges;
const createSuggestions = isLevel3 ? createLevel3Suggestions : isLevel2 ? createLevel2Suggestions : createLevel1Suggestions;
const editor = document.getElementById('code-editor');
const learning = new LearningPanel(document.getElementById('learning-panel'), challengeDefinitions);
const lineNumbers = document.getElementById('code-line-numbers-content');
const runButton = document.getElementById('run-code');
const resetButton = document.getElementById('reset');
const clearButton = document.getElementById('clear-code');
const hintButton = document.getElementById('hint');
const hintButtonLabel = hintButton.querySelector('.hint-button__label');
const missionFocusButton = document.getElementById('mission-focus');
const missionCheckButton = document.getElementById('mission-check');
const mobileMapControlsToggle = document.getElementById('mobile-map-controls-toggle');
const mapControls = mobileMapControlsToggle?.closest('.game-map-controls');
const debugPreviousMissionButton = document.getElementById('debug-previous-mission');
const debugNextMissionButton = document.getElementById('debug-next-mission');
const debugSkipChallengeButton = document.getElementById('debug-skip-challenge');
const debugAnswerButton = document.getElementById('debug-answer');
const debugStoryToggleButton = document.getElementById('debug-story-toggle');
const materialButton = document.getElementById('material-open');
const feedback = document.getElementById('feedback');
const feedbackMessage = document.getElementById('feedback-message');
const feedbackOkButton = document.getElementById('feedback-ok');
const guideTitle = document.getElementById('guide-title');
const guideNextLabel = document.getElementById('guide-next-label');
const guideCopy = feedback.querySelector('.mission-guide__copy');
const guideStage = feedback.querySelector('.mission-guide__stage');
const reducedMotion = { get matches() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || document.documentElement.classList.contains('pref-reduced-motion'); } };
let guideTransitioning = false;
const guideDialogue = new GuideDialogue();
const hintText = document.getElementById('hint-text');
const waterCount = document.getElementById('water-count');
const requiredWater = document.getElementById('required-water');
const fireStatus = document.getElementById('hud-fire-status');
const scoreValue = document.getElementById('score-value');
const healthBar = document.getElementById('health-bar');
const healthFill = document.getElementById('health-fill');
const damageOverlay = document.getElementById('damage-overlay');
const codeError = document.getElementById('code-error');
const missionTitle = document.getElementById('mission-title');
const targetList = document.getElementById('target-list');
const levelResult = document.getElementById('level-result');
const resultRating = document.getElementById('result-rating');
const resultBadge = document.getElementById('result-badge');
const resultReward = document.getElementById('result-reward');
const resultTitle = document.getElementById('result-title');
const resultEyebrow = document.getElementById('result-eyebrow');
const resultSubtitle = document.getElementById('result-subtitle');
const resultStars = document.getElementById('result-stars');
const resultStarReplay = document.getElementById('result-star-replay');
const nextLevelLink = document.getElementById('next-level-link');
const resultReplay = document.getElementById('result-replay');
const prototypePage = document.getElementById('prototype-page');
const tutorialSteps = levelNumber === 1 ? level1TutorialSteps
    : levelNumber === 2 ? level2TutorialSteps : level3TutorialSteps;
const gameTutorial = new Level1Tutorial(document.getElementById('game-tutorial'));
const defaultHint = 'Susun instruksi dari atas ke bawah.';
const gameContainer = document.getElementById('game-container');
const hasAccount = gameContainer.dataset.hasAccount === 'true';
const isDebugAdmin = gameContainer.dataset.debugAdmin === 'true';
const earnedAchievementKeys = new Set(JSON.parse(gameContainer.dataset.earnedAchievements || '[]'));
const achievementQueue = [];
let achievementToastOpen = false;
let currentChallenge = Number(gameContainer.dataset.resumeChallenge ?? 1);
let hintIndex = 0;
let latestState = {};
let completedTargets = new Set();
const shownStarterCodes = new Set();
let suppressNextGuideInstruction = false;
const completedChallenges = new Set(Array.from({ length: currentChallenge - 1 }, (_, index) => index + 1));
let levelCompleted = false;
let score = 100;
let resultCanAdvance = false;
let sceneReady = false;
let operationInProgress = false;
let cameraFocusInProgress = false;
let debugProgressActive = isDebugAdmin;
const debugHistory = [];
const progressStatus = document.getElementById('progress-sync-status');
const progressRetry = document.getElementById('progress-sync-retry');
const saveWarning = document.getElementById('game-sync-warning');
let savingState = 'saved';
let starRevealTimers = [];

function revealResultStars(stars, celebrate = true) {
    starRevealTimers.forEach(clearTimeout);
    starRevealTimers = [];
    const starImages = [...resultStars.querySelectorAll('span')];
    starImages.forEach(star => star.classList.remove('is-revealed'));
    levelResult.classList.remove('is-celebrating');

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        starImages.slice(0, stars).forEach(star => star.classList.add('is-revealed'));
        return;
    }

    // Mulai ulang kilau saat pemain menekan tombol putar animasi.
    void levelResult.offsetWidth;
    if (stars > 0 && celebrate) levelResult.classList.add('is-celebrating');
    starImages.slice(0, stars).forEach((star, index) => {
        starRevealTimers.push(setTimeout(() => {
            star.classList.add('is-revealed');
            if (!levelResult.hidden) gameAudio.play('target');
        }, 260 + index * 330));
    });
}

function showSaveStatus(state) {
    savingState = state;
    progressStatus.textContent = state === 'saving' ? 'Menyimpan progres dan pencapaian…'
        : state === 'saved' ? 'Progres dan pencapaian tersimpan di akunmu.'
            : 'Progres belum tersimpan. Periksa koneksi, lalu coba simpan lagi sebelum keluar.';
    progressRetry.hidden = state !== 'error';
    saveWarning.hidden = state !== 'error' || levelCompleted;
    resultReplay.disabled = state === 'saving';
    levelResult.querySelectorAll('.level-result__actions a').forEach(link => {
        const disabled = !resultCanAdvance && link === nextLevelLink
            || state === 'saving' || (state === 'error' && link.hasAttribute('data-requires-save'));
        link.classList.toggle('progress-sync-pending', disabled);
        link.setAttribute('aria-disabled', String(disabled));
    });
}
const progressSync = gameContainer.dataset.progressUrl ? new ProgressSync({
    url: gameContainer.dataset.progressUrl,
    token: document.querySelector('meta[name="csrf-token"]').content,
    level: levelNumber,
    onStatus: showSaveStatus,
    onSaved: data => {
        const completionAchievementKey = getLevelCompletionAchievementKey(levelNumber);
        for (const achievement of data.achievements ?? []) {
            if (!achievement.earned || earnedAchievementKeys.has(achievement.key)) continue;
            earnedAchievementKeys.add(achievement.key);
            // Lencana penyelesaian sudah ditampilkan oleh showLevelResult().
            if (achievement.key === completionAchievementKey) continue;
            achievementQueue.push(achievement);
        }
        showNextAchievement();
    },
}) : null;
const activitySync = gameContainer.dataset.activityUrl ? new GameActivitySync({
    url: gameContainer.dataset.activityUrl,
    token: document.querySelector('meta[name="csrf-token"]').content,
    level: levelNumber,
}) : null;
let activeStartedAt = document.visibilityState === 'visible' ? performance.now() : null;
let activeRemainderMs = 0;

function captureActiveTime() {
    if (!activitySync || activeStartedAt === null) return;
    const now = performance.now();
    activeRemainderMs += Math.max(0, now - activeStartedAt);
    activeStartedAt = now;
    const seconds = Math.floor(activeRemainderMs / 1000);
    if (seconds < 1) return;
    activeRemainderMs -= seconds * 1000;
    activitySync.addActiveSeconds(seconds);
}

window.setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    captureActiveTime();
    void activitySync?.flush();
}, 15000);
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
        captureActiveTime();
        activeStartedAt = null;
        void activitySync?.flush({ keepalive: true });
    } else {
        activeStartedAt = performance.now();
    }
});
window.addEventListener('pagehide', () => {
    captureActiveTime();
    void activitySync?.flush({ keepalive: true });
});
progressRetry.addEventListener('click', () => { void progressSync?.flush(); });
let pendingLevel3Checkpoint = null;
let checkpointSaving = false;
async function saveLevel3Checkpoint(checkpoint = pendingLevel3Checkpoint) {
    if (debugProgressActive) return;
    if (!gameContainer.dataset.checkpointUrl || !checkpoint) return;
    pendingLevel3Checkpoint = structuredClone(checkpoint);
    if (checkpointSaving) return;
    checkpointSaving = true;
    try {
        while (pendingLevel3Checkpoint) {
            const snapshot = pendingLevel3Checkpoint;
            if (progressSync && !await progressSync.flush()) return;
            const response = await fetch(gameContainer.dataset.checkpointUrl, {
                method: 'POST', keepalive: true,
                headers: { 'Content-Type': 'application/json', Accept: 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content },
                body: JSON.stringify({ checkpoint: snapshot }),
            });
            if (!response.ok) throw new Error('Checkpoint belum tersimpan.');
            if (pendingLevel3Checkpoint === snapshot) pendingLevel3Checkpoint = null;
        }
        showSaveStatus('saved');
    } catch { showSaveStatus('error'); }
    finally { checkpointSaving = false; }
}
progressRetry.addEventListener('click', () => { void saveLevel3Checkpoint(); });
saveWarning.addEventListener('click', () => { void progressSync?.flush(); });
saveWarning.addEventListener('click', () => { void saveLevel3Checkpoint(); });
levelResult.addEventListener('click', event => {
    if (event.target.closest('a[aria-disabled="true"]')) event.preventDefault();
});

function updateLineNumbers() {
    const lineCount = editor.value.split('\n').length;
    lineNumbers.textContent = Array.from(
        { length: lineCount },
        (_, index) => `${index + 1}.`,
    ).join('\n');
    lineNumbers.style.transform = `translateY(-${editor.scrollTop}px)`;
}

function showFeedback(message, state = 'info') {
    guideDialogue.start([{ message, state }]);
    updateControls();
    renderGuide(true);
}

function afterStoryTransition(callback) {
    const storyIsVisible = document.body.classList.contains('story-is-open');
    const gameIsEntering = document.body.classList.contains('game-after-story-entering');
    if (!storyIsVisible && !gameIsEntering) {
        callback();
        return;
    }

    window.addEventListener('pyro:story-transition-complete', callback, { once: true });
}

function afterGameLayoutSettles(callback) {
    // Dua frame memberi Phaser waktu menerima resize terakhir setelah story ditutup.
    requestAnimationFrame(() => requestAnimationFrame(callback));
}

function hideFeedback() {
    guideDialogue.reset();
    feedback.close();
    document.body.classList.remove('guide-is-open');
}

function renderGuide(showInstruction = false) {
    if (levelCompleted) return;
    const entry = guideDialogue.current;
    if (!entry && !showInstruction) return;
    const wasOpen = feedback.open;
    feedback.dataset.state = entry?.state ?? 'instruction';
    if (isLevel3) {
        const speaker = entry?.state === 'info' ? 'player' : 'commander';
        feedback.dataset.speaker = speaker;
        feedback.querySelector('[data-guide-speaker-name]').textContent = speaker === 'commander' ? 'KOMANDAN' : 'ANGGOTA PYRORESCUE';
        feedback.querySelector('[data-guide-speaker-role]').textContent = speaker === 'commander' ? 'KOMANDAN OPERASI' : 'TIM PENYELAMAT';
    }
    const titles = {
        instruction: 'Langkah berikutnya',
        info: 'Arti kode yang kamu jalankan',
        success: 'Misi berhasil!',
        error: 'Mari perbaiki kodenya',
    };
    guideTitle.textContent = titles[feedback.dataset.state];
    const presentation = !entry
        ? getGuidePresentation({ levelNumber, challengeNumber: currentChallenge, state: latestState })
        : null;
    const message = entry?.message ?? presentation.message;
    renderGuideMessage(
        feedbackMessage,
        message,
        entry?.code ?? presentation?.code ?? '',
        entry?.analogy ?? presentation?.analogy ?? null,
        entry?.topic ?? presentation?.topic ?? '',
    );
    guideNextLabel.textContent = entry ? 'Lanjut' : 'Mengerti, ayo mulai';
    guideCopy.scrollTop = 0;
    if (!wasOpen) {
        document.body.classList.add('guide-is-open');
        feedback.showModal();
    } else if (!reducedMotion.matches) {
        guideCopy.animate([
            { opacity: 0, transform: 'translateX(20px)' },
            { opacity: 1, transform: 'translateX(0)' },
        ], { duration: 260, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    }
    feedbackOkButton.focus({ preventScroll: true });
    updateControls();
}

async function nextGuideMessage() {
    if (guideTransitioning || !feedback.open) return;
    guideTransitioning = true;
    feedbackOkButton.disabled = true;
    gameAudio.play('uiClick');
    const hasExplanation = Boolean(guideDialogue.current);

    try {
        if (!reducedMotion.matches) {
            const target = hasExplanation ? guideCopy : guideStage;
            await target.animate([
                { opacity: 1, transform: 'translate(0, 0)' },
                { opacity: 0, transform: hasExplanation ? 'translate(-14px, 0)' : 'translate(0, 24px)' },
            ], { duration: 150, easing: 'ease-in', fill: 'forwards' }).finished;
            target.getAnimations().forEach((animation) => animation.cancel());
        }
        if (hasExplanation) {
            const challengeBefore = currentChallenge;
            guideDialogue.next();
            if (suppressNextGuideInstruction && !guideDialogue.current) {
                suppressNextGuideInstruction = false;
                hideFeedback();
                editor.focus({ preventScroll: true });
                return;
            }
            if (cameraFocusInProgress || (isLevel2 && currentChallenge !== challengeBefore)) hideFeedback();
            else renderGuide(true);
        } else {
            hideFeedback();
            editor.focus({ preventScroll: true });
        }
    } finally {
        guideTransitioning = false;
        feedbackOkButton.disabled = false;
        if (feedback.open) feedbackOkButton.focus({ preventScroll: true });
        updateControls();
    }
}

// Tombol aksi dikunci selama animasi dan selama penjelasan masih dibaca.
function areControlsLocked() {
    return operationInProgress || cameraFocusInProgress || levelCompleted || !sceneReady || feedback.open
        || Boolean(guideDialogue.current) || Boolean(gameTutorial?.opened);
}

function updateControls() {
    const locked = areControlsLocked();
    runButton.disabled = locked;
    resetButton.disabled = locked;
    clearButton.disabled = locked;
    missionFocusButton.disabled = locked;
    if (debugPreviousMissionButton) debugPreviousMissionButton.disabled = locked || debugHistory.length === 0;
    if (debugNextMissionButton) debugNextMissionButton.disabled = locked;
    if (debugSkipChallengeButton) debugSkipChallengeButton.disabled = locked;
    if (debugAnswerButton) debugAnswerButton.disabled = locked || !getDebugAnswer(levelNumber, currentChallenge, latestState);
    if (missionCheckButton) {
        const missionCheckAvailable = (hasEvaluation && currentChallenge === 4)
            || canOpenMissionCheck(levelNumber, latestState);
        missionCheckButton.disabled = locked;
        missionCheckButton.classList.toggle('is-unavailable', !missionCheckAvailable);
        missionCheckButton.setAttribute('aria-disabled', String(!missionCheckAvailable));
        missionCheckButton.title = missionCheckAvailable
            ? 'Buka penjelasan misi saat ini'
            : 'Datangi titik misi terlebih dahulu';
    }
    const tutorialButton = document.getElementById('tutorial-open');
    if (tutorialButton) tutorialButton.disabled = locked;
}

function showMissionTarget(target = getMissionCameraTarget(
    levelNumber,
    currentChallenge,
    scene,
    latestState,
), holdDuration = 1400, onComplete = () => {}) {
    if (!target) {
        onComplete();
        return;
    }

    cameraFocusInProgress = true;
    updateControls();
    const started = focusMissionTarget(scene, target, reducedMotion.matches, () => {
        cameraFocusInProgress = false;
        updateControls();
        onComplete();
    }, holdDuration);
    if (!started) {
        cameraFocusInProgress = false;
        updateControls();
        onComplete();
    }
}

function reduceScore(penalty) {
    score = deductScore(score, penalty);
    scoreValue.textContent = score;
    healthBar.setAttribute('aria-valuenow', String(score));
    healthFill.style.width = `${score}%`;
    healthBar.classList.toggle('is-warning', score < 70 && score > 30);
    healthBar.classList.toggle('is-critical', score <= 30);
}

function showCodeError(message = '') {
    codeError.textContent = message;
    codeError.hidden = !message;
}

async function restartLevel({ message = 'HP habis. Level diulang dari Challenge 1 dengan HP penuh.' } = {}) {
    hideFeedback();
    showCodeError();
    currentChallenge = 1;
    completedChallenges.clear();
    levelCompleted = false;
    resultCanAdvance = false;
    levelResult.hidden = true;
    prototypePage.inert = false;
    score = 100;
    reduceScore(0);
    configureChallenge({ updateScene: false });
    autocomplete.hide();
    gameAudio.play('reset');
    await scene.resetChallenge(1, true, true);
    showCodeError(message);
}

async function applyDamage(penalty) {
    reduceScore(penalty);
    gameAudio.play('damage');
    await playCollisionFeedback(scene, damageOverlay, reducedMotion.matches);
    if (score > 0) return false;
    await restartLevel();
    return true;
}

function showBadge(badge) {
    document.querySelector('.level-badge-toast')?.remove();
    const toast = document.createElement('div');
    toast.className = `level-badge-toast badge--${badge.style}`;
    toast.setAttribute('role', 'status');
    const medal = document.createElement('span');
    medal.className = 'level-badge-toast__medal';
    medal.setAttribute('aria-hidden', 'true');
    medal.append(resultBadge.querySelector('.achievement-badge').cloneNode(true));
    const copy = document.createElement('div');
    const heading = document.createElement('strong');
    heading.textContent = `Badge diraih: ${badge.title}`;
    const detail = document.createElement('p');
    detail.textContent = `${badge.tier} · ${score}% · Level ${levelNumber} selesai`;
    copy.append(heading, detail);
    toast.append(medal, copy);
    document.body.append(toast);
    window.setTimeout(() => toast.remove(), 6500);
}

function showNextAchievement() {
    if (achievementToastOpen || !achievementQueue.length) return;
    achievementToastOpen = true;
    const achievement = achievementQueue.shift();
    const toast = document.createElement('div');
    toast.className = 'achievement-toast';
    toast.setAttribute('role', 'status');
    const medal = document.getElementById('achievement-icon-library')
        ?.querySelector(`[data-achievement-key="${achievement.key}"] .achievement-badge`)
        ?.cloneNode(true);
    if (medal) toast.append(medal);
    const copy = document.createElement('div');
    const label = document.createElement('span');
    label.className = 'achievement-toast__label';
    label.textContent = 'PENCAPAIAN BARU';
    const title = document.createElement('strong');
    title.textContent = achievement.title;
    copy.append(label, title);
    toast.append(copy);
    document.body.append(toast);
    window.setTimeout(() => {
        toast.remove();
        achievementToastOpen = false;
        showNextAchievement();
    }, 4200);
}

function hideHint() {
    hintText.hidden = true;
    hintButton.setAttribute('aria-expanded', 'false');
    hintButton.setAttribute('aria-label', 'Buka hint');
    hintButtonLabel.textContent = 'Hint';
}

// 2. Cocokkan keadaan game dengan target, lalu perbarui panel misi.
function isTargetComplete(targetKey, state) {
    if (isLevel3) {
        return targetKey.startsWith('step-') && Number(targetKey.slice(5)) < (state.step ?? 0);
    }
    if (isLevel2) {
        const needsWater = needsLevel2Water(
            currentChallenge,
            state.water,
            state.sprays,
            challengeDefinitions,
        );
        return targetKey === 'location' ? state.atFire && !needsWater
            : targetKey === 'water' ? isLevel2WaterTargetComplete(currentChallenge, state.water)
                : targetKey === 'fire' ? state.fireOut : targetKey === 'finish' && state.atFinish;
    }
    if (targetKey === 'location') {
        if (currentChallenge === 1) {
            return state.atPump;
        }

        return currentChallenge === 2 ? state.atPost1 : state.atPost2;
    }

    if (targetKey === 'water') {
        return state.water === challengeDefinitions[currentChallenge].requiredWater;
    }

    if (targetKey === 'finish') {
        return state.atFinish;
    }

    return targetKey === 'transfer'
        && state.postWater === challengeDefinitions[currentChallenge].requiredWater
        && state.hasDeliveredWater;
}

// Dipanggil setelah Run gerakan selesai, bukan saat melewati penanda di tengah jalan.
function showMarkerStarterCode() {
    if (isLevel2 && currentChallenge === 1 && latestState.atPump) {
        const emptyPumpKey = '2:1:pump-empty';
        if (!shownStarterCodes.has(emptyPumpKey)) {
            shownStarterCodes.add(emptyPumpKey);
            editor.value = '';
            editor.dispatchEvent(new Event('input', { bubbles: true }));
            autocomplete.hide();
            document.getElementById('editor-action-status').textContent = 'PyroPad dikosongkan. Ketik sendiri kode untuk mengisi tangki dengan 6 unit air.';
        }
        return;
    }

    const level3WaterTarget = isLevel3
        ? getLevel3WaterTarget(currentChallenge, latestState.step)
        : null;
    if (level3WaterTarget !== null && latestState.atPump) {
        const emptyPumpKey = `3:${currentChallenge}:${latestState.step}:pump-empty`;
        if (!shownStarterCodes.has(emptyPumpKey)) {
            shownStarterCodes.add(emptyPumpKey);
            editor.value = '';
            editor.dispatchEvent(new Event('input', { bubbles: true }));
            autocomplete.hide();
            document.getElementById('editor-action-status').textContent = `PyroPad dikosongkan. Ketik sendiri kode untuk mengisi tangki hingga ${level3WaterTarget} unit air.`;
        }
        return;
    }

    const starter = getChallengeStarterCode(levelNumber, currentChallenge, {
        ...latestState, atLocation: isTargetComplete('location', latestState),
    });
    if (starter && !shownStarterCodes.has(starter.key)) {
        shownStarterCodes.add(starter.key);
        editor.value = starter.code;
        editor.scrollTop = 0;
        editor.scrollLeft = 0;
        editor.dispatchEvent(new Event('input', { bubbles: true }));
        const placeholderStart = starter.code.indexOf('...');
        editor.setSelectionRange(placeholderStart, placeholderStart + 3);
        autocomplete.hide();
        document.getElementById('editor-action-status').textContent = 'Kisi-kisi tersedia. Ganti setiap ... dengan kode jawabanmu.';
    }
}

function renderMissionState(state = {}) {
    const { suppressTargetAudio = false, ...persistentState } = state;
    const previousStep = latestState.step;
    if (typeof persistentState.fireNearby === 'boolean') {
        gameAudio.setFireNearby(persistentState.fireNearby);
    }
    latestState = { ...latestState, ...persistentState };
    if (isLevel3 && previousStep !== undefined && latestState.step !== previousStep) {
        hintIndex = 0;
        hideHint();
    }

    if (hasEvaluation) {
        renderFireStatus(fireStatus, latestState.sprays, latestState.requiredWater);
    }

    if (isLevel3) {
        const visibleHud = new Set(latestState.hud ?? []);
        document.getElementById('hud-water').hidden = false;
        document.getElementById('hud-rescue').hidden = !visibleHud.has('animal');
        document.getElementById('rescued-count').textContent = latestState.rescuedCount ?? 0;
        // Reset mengembalikan checklist ke checkpoint, bukan riwayat aksi yang dibatalkan.
        completedTargets = new Set(challengeDefinitions[currentChallenge].targets
            .filter(target => isTargetComplete(target.key, latestState)).map(target => target.key));
    }
    const counter = levelNumber === 1 && currentChallenge === 4
        ? latestState.postWater : latestState.water;
    if (Number.isFinite(counter)) {
        waterCount.textContent = counter;
    }

    for (const target of challengeDefinitions[currentChallenge].targets) {
        if (isTargetComplete(target.key, latestState)) {
            const canPlayTargetCue = shouldPlayTargetCue({
                isLevel2,
                targetKey: target.key,
                suppressTargetAudio,
            });
            if (!completedTargets.has(target.key) && canPlayTargetCue) {
                gameAudio.play('target');
            }
            completedTargets.add(target.key);
        }
    }

    for (const item of targetList.querySelectorAll('[data-target-key]')) {
        item.classList.toggle('is-complete', completedTargets.has(item.dataset.targetKey));
    }
    updateControls();
}

function renderTargets() {
    const definition = challengeDefinitions[currentChallenge];
    const items = definition.targets.map((target, index) => {
        const item = document.createElement('li');
        const check = document.createElement('span');
        check.className = 'target-check';
        check.setAttribute('aria-hidden', 'true');
        item.dataset.targetKey = target.key;
        item.append(check, `${index + 1}. ${target.label}`);
        return item;
    });

    targetList.classList.toggle('target-list--compact', items.length > 3);
    targetList.replaceChildren(...items);
}

function configureChallenge({ updateScene = true } = {}) {
    const definition = challengeDefinitions[currentChallenge];
    completedTargets = new Set();
    shownStarterCodes.clear();
    latestState = {};
    hintIndex = 0;
    missionTitle.textContent = definition.title;
    if (hasEvaluation) renderFireStatus(fireStatus, 0, definition.requiredWater);
    guideDialogue.reset();
    requiredWater.textContent = isLevel3 ? 5 : hasEvaluation ? getLevel2WaterCapacity() : definition.requiredWater;
    if (levelNumber === 1) {
        const waterHud = requiredWater.closest('.hud-counter');
        waterHud.title = currentChallenge === 4 ? 'Air telah diterima Pos 2' : 'Isi air / target';
        waterHud.setAttribute('aria-label', currentChallenge === 4
            ? 'Air yang diterima Pos 2' : 'Isi air dan target');
    }
    if (hasEvaluation) {
        const capacity = isLevel3 ? 5 : getLevel2WaterCapacity();
        const waterHud = requiredWater.closest('.hud-counter');
        waterHud.title = `Isi tangki / kapasitas ${capacity} unit`;
        waterHud.setAttribute('aria-label', `Isi tangki dan kapasitas ${capacity} unit air`);
    }
    hintText.textContent = defaultHint;
    hideHint();
    const isEvaluation = hasEvaluation && currentChallenge === 4;
    prototypePage.classList.toggle('is-evaluation', isEvaluation);
    materialButton.hidden = isEvaluation;
    hintButton.hidden = isEvaluation;
    editor.value = '';
    updateLineNumbers();
    renderTargets();
    learning.setChallenge(currentChallenge);
    autocomplete.setSuggestions(createSuggestions(
        definition.requiredWater,
        currentChallenge,
    ));

    if (updateScene) {
        scene.setChallenge(currentChallenge);
        showMarkerStarterCode();
    }
}

function showLevelResult(missionComplete = true) {
    const badge = badgeForScore(levelNumber, score);
    const stars = starsForFinish(score, missionComplete);
    resultCanAdvance = missionComplete;
    levelCompleted = true;
    hideFeedback();
    resultEyebrow.textContent = missionComplete ? 'MISI SELESAI' : 'FINISH TERCAPAI';
    resultTitle.textContent = missionComplete ? `Level ${levelNumber} berhasil!` : 'Misi belum tuntas';
    resultSubtitle.textContent = missionComplete
        ? getLevelCompletionMessage(levelNumber, score, hasAccount)
        : 'Masih ada tugas yang perlu diselesaikan sebelum level selesai.';
    resultRating.textContent = badge.title;
    document.getElementById('result-tier').textContent = badge.tier;
    document.getElementById('result-score').textContent = `${score}%`;
    document.getElementById('result-star-count').textContent = `${stars} / 3 bintang${missionComplete ? '' : ' percobaan'}`;
    resultStars.setAttribute('aria-label', `${stars} dari 3 bintang`);
    levelResult.querySelectorAll('.level-result__stars span').forEach((star, index) => {
        star.classList.toggle('is-unearned', index >= stars);
    });
    resultStarReplay.hidden = stars === 0;
    resultStarReplay.dataset.stars = String(stars);
    resultStarReplay.dataset.celebrate = String(missionComplete);
    resultBadge.className = `level-result__badge badge--${badge.style}`;
    resultReward.hidden = !missionComplete;
    document.getElementById('progress-sync-status').hidden = !missionComplete;
    if (nextLevelLink) nextLevelLink.hidden = !resultCanAdvance;
    levelResult.classList.toggle('is-incomplete', !missionComplete);
    levelResult.hidden = false;
    revealResultStars(stars, missionComplete);
    if (debugProgressActive) {
        progressStatus.hidden = false;
        progressStatus.textContent = 'Mode debug aktif. Hasil sesi ini tidak disimpan ke akun.';
        resultReplay.disabled = false;
    } else if (progressSync) showSaveStatus(savingState);
    prototypePage.inert = true;
    (resultReplay.disabled ? resultTitle : resultReplay).focus();
    if (missionComplete && isFirstLevelCompletion(levelNumber, earnedAchievementKeys)) {
        earnedAchievementKeys.add(getLevelCompletionAchievementKey(levelNumber));
        showBadge(badge);
    }
}

function advanceChallenge({ focusTarget = true, saveProgress = true } = {}) {
    completedChallenges.add(currentChallenge);
    if (progressSync && saveProgress && !debugProgressActive) {
        void progressSync.save(currentChallenge, currentChallenge === 4 ? score : null);
    }

    if (currentChallenge === 4) {
        gameAudio.play('levelComplete');
        showLevelResult();
        return;
    }

    if (!hasEvaluation) gameAudio.play('challengeComplete');
    currentChallenge += 1;
    configureChallenge();
    if (focusTarget) showMissionTarget();
}

// 3. Hubungkan panel HTML dengan scene Phaser dan bantuan penulisan kode.
const Scene = isLevel3 ? Level3Scene : isLevel2 ? Level2Scene : Level1Scene;
const scene = new Scene({
    debugTeleportEnabled: isDebugAdmin,
    assetBaseUrl: document.getElementById('game-container').dataset.assetBaseUrl,
    savedCheckpoint: isLevel3 ? JSON.parse(gameContainer.dataset.level3Checkpoint || 'null') : null,
    onCheckpoint: checkpoint => { if (isLevel3) void saveLevel3Checkpoint(checkpoint); },
    onBranch: branch => {
        if (!isLevel3) return;
        editor.style.backgroundImage = branch
            ? `linear-gradient(to bottom, transparent ${(branch.line - 1) * parseFloat(getComputedStyle(editor).lineHeight)}px, #ffd45f33 0, #ffd45f33 ${branch.line * parseFloat(getComputedStyle(editor).lineHeight)}px, transparent 0)` : '';
        document.getElementById('editor-action-status').textContent = branch
            ? `Baris ${branch.line}: ${branch.condition} = ${branch.result ? 'True' : 'False'}` : '';
    },
    async onDebugTeleport(teleportState = {}) {
        if (!isDebugInteractionTarget(levelNumber, currentChallenge, {
            ...latestState,
            reachedObjective: teleportState.reachedObjective,
        })) return;

        showMarkerStarterCode();
        if (levelNumber === 1 && currentChallenge === 2) {
            const outcome = await scene.runCommands([]);
            if (outcome.missionSuccess) {
                scene.markChallengeComplete();
                gameAudio.play('challengeComplete');
                const bridgeMessage = getChallengeBridge(levelNumber, currentChallenge);
                guideDialogue.start(
                    [
                        { message: outcome.message, state: 'success' },
                        ...(bridgeMessage ? [{ ...bridgeMessage, state: 'instruction' }] : []),
                    ],
                    () => advanceChallenge(),
                );
                renderGuide(true);
                return;
            }
        }

        renderGuide(true);
    },
    async onReady() {
        if (currentChallenge > 1) await scene.resetChallenge(currentChallenge);
        sceneReady = true;
        configureChallenge();
        window.dispatchEvent(new Event('pyro:game-ready'));
        afterStoryTransition(() => afterGameLayoutSettles(() => {
            stabilizeMapCamera(scene);

            if (levelNumber === 1 && currentChallenge === 1) {
                editor.value = level1SequenceStarterCode;
                updateLineNumbers();
                const placeholderStart = editor.value.indexOf('...');
                editor.setSelectionRange(placeholderStart, placeholderStart + 3);
                gameTutorial.openSequence((reason) => {
                    updateControls();
                    if (reason === 'skipped') {
                        renderGuide(true);
                        return;
                    }
                    editor.focus({ preventScroll: true });
                    editor.setSelectionRange(placeholderStart, placeholderStart + 3);
                });
                updateControls();
            } else if (isLevel3) {
                const openingTarget = getOpeningMissionCameraTarget(levelNumber, currentChallenge, scene);
                showMissionTarget(openingTarget, 1400, () => renderGuide(true));
            } else {
                renderGuide(true);
            }
        }));
    },
    onLoadError() {
        window.dispatchEvent(new Event('pyro:game-load-error'));
        gameAudio.play('commandError');
        showFeedback('Aset game gagal dimuat. Muat ulang halaman untuk mencoba lagi.', 'error');
    },
    onStateChange: renderMissionState,
    onAudio: (cue) => gameAudio.play(cue),
});
gameTutorial.setMapScene(scene);
document.getElementById('tutorial-open')?.addEventListener('click', () => {
    if (areControlsLocked()) return;
    gameAudio.play('uiClick');
    gameTutorial.open(updateControls, { steps: tutorialSteps });
    updateControls();
});

function renderDebugStoryToggle() {
    if (!debugStoryToggleButton) return;
    const presentation = getDebugStoryButtonPresentation(readDebugStoryDisabled());
    debugStoryToggleButton.textContent = presentation.label;
    debugStoryToggleButton.setAttribute('aria-pressed', String(presentation.pressed));
    debugStoryToggleButton.title = presentation.status;
}

debugStoryToggleButton?.addEventListener('click', () => {
    const disabled = setDebugStoryDisabled(!readDebugStoryDisabled());
    const presentation = getDebugStoryButtonPresentation(disabled);
    renderDebugStoryToggle();
    document.getElementById('editor-action-status').textContent = presentation.status;
});
renderDebugStoryToggle();

missionFocusButton.addEventListener('click', () => {
    if (areControlsLocked()) return;
    gameAudio.play('uiClick');
    hideHint();
    showMissionTarget(undefined, 2000);
});
missionCheckButton?.addEventListener('click', () => {
    if (areControlsLocked()) return;
    gameAudio.play('uiClick');
    hideHint();
    renderGuide(true);
});

function enableDebugProgress() {
    debugProgressActive = true;
    pendingLevel3Checkpoint = null;
    scene.enableDebugProgress?.();
    document.getElementById('editor-action-status').textContent = 'Navigasi debug aktif. Perubahan progres tidak disimpan ke akun.';
}

function playLevel3RouteFogTransition() {
    cameraFocusInProgress = true;
    updateControls();
    scene.transitionRouteFogToUpperRight(reducedMotion.matches, () => {
        cameraFocusInProgress = false;
        updateControls();
        // Setelah transisi Challenge 2, tampilkan kembali tujuan C3 di persimpangan.
        // Sebelumnya kamera kembali ke pemain tanpa membuka panduan atau fokus tujuan berikutnya.
        if (!levelCompleted && currentChallenge === 3) {
            showMissionTarget(undefined, 1400, () => renderGuide(true));
            return;
        }
        renderGuide(true);
    });
}

function rememberDebugMission() {
    debugHistory.push({
        mission: scene.debugSnapshot(),
        completedChallenges: [...completedChallenges],
    });
}

function navigateDebugForward({ wholeChallenge = false } = {}) {
    if (!isDebugAdmin || areControlsLocked()) return;

    hideFeedback();
    showCodeError();
    enableDebugProgress();
    operationInProgress = true;
    updateControls();

    try {
        let outcome;
        do {
            // Simpan setiap submisi, termasuk ketika satu challenge dilewati sekaligus.
            // Dengan begitu "Sebelumnya" selalu mundur tepat satu misi.
            rememberDebugMission();
            outcome = scene.debugSkipMission();
        } while (wholeChallenge && !outcome.challengeComplete);

        if (outcome.challengeComplete) {
            const completedChallenge = currentChallenge;
            scene.markChallengeComplete();
            advanceChallenge({ focusTarget: false, saveProgress: false });
            if (isLevel3 && !levelCompleted && completedChallenge === 2) playLevel3RouteFogTransition();
        }

        document.getElementById('editor-action-status').textContent = wholeChallenge
            ? 'Challenge dilewati. Cerita tetap mengikuti pengaturan yang dipilih.'
            : 'Berpindah ke misi berikutnya. Cerita tetap mengikuti pengaturan yang dipilih.';

    } finally {
        operationInProgress = false;
        updateControls();
    }
}

function restorePreviousDebugMission() {
    if (!isDebugAdmin || areControlsLocked() || debugHistory.length === 0) return;
    const previous = debugHistory.pop();

    hideFeedback();
    showCodeError();
    enableDebugProgress();
    operationInProgress = true;
    updateControls();

    try {
        currentChallenge = previous.mission.challenge;
        completedChallenges.clear();
        for (const challenge of previous.completedChallenges) completedChallenges.add(challenge);
        configureChallenge({ updateScene: false });
        scene.debugRestoreMission(previous.mission);
        document.getElementById('editor-action-status').textContent = 'Kembali ke misi sebelumnya. Pengaturan cerita tidak berubah.';
    } finally {
        operationInProgress = false;
        updateControls();
    }
}

debugPreviousMissionButton?.addEventListener('click', restorePreviousDebugMission);
debugNextMissionButton?.addEventListener('click', () => navigateDebugForward());
debugSkipChallengeButton?.addEventListener('click', () => navigateDebugForward({ wholeChallenge: true }));
debugAnswerButton?.addEventListener('click', () => {
    if (!isDebugAdmin || areControlsLocked()) return;
    const answer = getDebugAnswer(levelNumber, currentChallenge, latestState);
    if (!answer) return;
    editor.value = answer;
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    editor.focus({ preventScroll: true });
    document.getElementById('editor-action-status').textContent = 'Jawaban contoh misi aktif terisi. Tekan Run Code untuk mengujinya.';
});
const autocomplete = new CodeAutocomplete(
    editor,
    document.getElementById('code-suggestions'),
    createSuggestions(challengeDefinitions[1].requiredWater, 1),
);

// 4. Validasi dahulu, jalankan aksi, lalu tampilkan hasilnya.
async function runCode() {
    if (areControlsLocked()) return;
    showCodeError();

    const definition = challengeDefinitions[currentChallenge];
    activitySync?.recordRun();
    const submittedCode = editor.value;
    const stepBeforeRun = latestState.step;
    if (isLevel3) {
        scene.mission.attempts += 1;
        scene.mission.checkpoint.attempts = scene.mission.attempts;
        void saveLevel3Checkpoint(scene.mission.checkpoint);
    }
    const initialWater = latestState.water ?? 0;
    const instructionBefore = getGuideInstruction({
        levelNumber,
        challengeNumber: currentChallenge,
        state: latestState,
    });
    const result = validator[isLevel3 ? 'validateConditional' : isLevel2 ? 'validateLoop' : 'validateVariable'](
        submittedCode,
        definition.requiredWater,
        currentChallenge,
    );

    if (!result.syntaxValid || !result.conceptValid) {
        activitySync?.recordMistake();
        void activitySync?.flush();
        operationInProgress = true;
        updateControls();
        try {
            gameAudio.play('commandError');
            showCodeError(result.message);
            const penalty = getMistakePenalty(levelNumber, currentChallenge, false);
            if (penalty > 0) await applyDamage(penalty);
        } finally {
            operationInProgress = false;
            updateControls();
        }
        return;
    }

    gameAudio.play('run');

    hideFeedback();
    operationInProgress = true;
    updateControls();

    try {
        const completedCommands = [];
        const outcome = await scene.runCommands(result.actions.commands, (command) => completedCommands.push(command));
        let deferredMissionTarget = null;
        if (isLevel3 && latestState.step !== stepBeforeRun && !outcome.missionSuccess && !outcome.routeTransition) {
            if (shouldRevealLevel3ObservedFire(currentChallenge, stepBeforeRun, latestState.step)) {
                scene.revealObservedFire(reducedMotion.matches);
            }
            deferredMissionTarget = scene.activeStep?.target ?? null;
        }
        if (isLevel2 && shouldFocusLevel2ObjectiveAfterWaterChange(
            currentChallenge,
            initialWater,
            latestState.water,
            latestState.sprays,
            challengeDefinitions,
        ) && !outcome.missionSuccess) {
            deferredMissionTarget = getMissionCameraTarget(levelNumber, currentChallenge, scene, latestState);
        }
        if (outcome.status === 'error') {
            activitySync?.recordMistake();
            void activitySync?.flush();
            if (!outcome.collision) {
                gameAudio.play('commandError');
                showCodeError(outcome.message);
            }
            const penalty = getMistakePenalty(levelNumber, currentChallenge, outcome.collision);
            if (penalty > 0) await applyDamage(penalty);
            return;
        }
        if (outcome.reachedFinish && !canFinishLevel(completedChallenges, currentChallenge, outcome, levelNumber)) {
            if (outcome.missionSuccess && currentChallenge < 4) {
                completedChallenges.add(currentChallenge);
                if (progressSync && !debugProgressActive) void progressSync.save(currentChallenge);
            }
            const reminder = levelNumber === 1
                ? 'FINISH belum dapat menyelesaikan level. Selesaikan ketiga challenge, lalu kembali ke FINISH.'
                : 'FINISH belum dapat menyelesaikan level. Selesaikan challenge dan evaluasi aktif, lalu kembali ke FINISH.';
            guideDialogue.start([{ message: reminder, state: 'instruction' }]);
            renderGuide(true);
            return;
        }
        if (outcome.missionSuccess) scene.markChallengeComplete();
        const completedWaterFill = completedCommands.some((command) => command.type === 'setWater');
        const shouldClearEditor = completedWaterFill
            || (isLevel3 && latestState.step !== stepBeforeRun && !outcome.missionSuccess)
            || (isLevel2 && latestState.fireOut
                && completedCommands.some((command) => command.type === 'spray'));
        if (shouldClearEditor) {
            editor.value = '';
            editor.dispatchEvent(new Event('input', { bubbles: true }));
            autocomplete.hide();
        }
        if (!outcome.missionSuccess && completedCommands.length > 0
            && editor.value === submittedCode) {
            showMarkerStarterCode();
        }
        const messages = explainExecutedCommands({
            levelNumber,
            challengeNumber: currentChallenge,
            commands: completedCommands,
            code: submittedCode,
            initialWater,
        }).map((message) => ({ message, state: 'info' }));

        const hasPartialSpray = (isLevel2 || isLevel3) && !outcome.missionSuccess
            && completedCommands.some((command) => command.type === 'spray');
        // Pemadaman parsial hanya membutuhkan pengingat singkat tentang sisa api.
        // Jangan buka ulang dialog misi lengkap atau menulis jawaban ke PyroPad.
        if (hasPartialSpray && !latestState.fireOut) {
            messages.splice(0, messages.length, { message: outcome.message, state: 'instruction' });
            suppressNextGuideInstruction = true;
        }

        const completedLevel2Lesson = isLevel2 && currentChallenge < 4 && outcome.missionSuccess;
        if (completedLevel2Lesson) {
            const explanation = messages.map((entry) => entry.message).join(' ');
            messages.splice(0, messages.length, {
                message: [explanation, definition.nextMessage].filter(Boolean).join(' '),
                state: 'info',
            });
        } else if ((outcome.missionSuccess || outcome.reachedFinish)
            && !(isLevel2 && outcome.missionSuccess)) {
            messages.push({ message: outcome.message,
                state: outcome.missionSuccess ? 'success' : 'info' });
            const bridgeMessage = outcome.missionSuccess
                ? getChallengeBridge(levelNumber, currentChallenge) : null;
            if (bridgeMessage) messages.push({ ...bridgeMessage, state: 'instruction' });
        }
        if (outcome.fogCleared) messages.push({ message: outcome.message, state: 'success' });
        const shouldOpenGuide = guideDialogue.start(messages, () => {
            if (outcome.missionSuccess) advanceChallenge({ focusTarget: !outcome.routeTransition });
            if (outcome.routeTransition) playLevel3RouteFogTransition();
            if (deferredMissionTarget && !outcome.routeTransition) {
                showMissionTarget(deferredMissionTarget, 1400, () => {
                    showMarkerStarterCode();
                    renderGuide(true);
                });
            }
            if (outcome.reachedFinish && !levelCompleted) {
                if (levelNumber === 1 && currentChallenge === 4 && outcome.missionSuccess) advanceChallenge();
            }
        }, {
            instructionBefore,
            instructionAfter: getGuideInstruction({
                levelNumber,
                challengeNumber: currentChallenge,
                state: latestState,
            }),
        });
        if (shouldOpenGuide) renderGuide(true);
    } catch (error) {
        console.error('Aksi game tidak dapat diselesaikan.', error);
        showFeedback('Aksi terhenti. Tekan Mengerti, lalu Ulangi untuk kembali ke awal challenge.', 'error');
    } finally {
        operationInProgress = false;
        updateControls();
    }
}

function toggleHint() {
    if (hasEvaluation && currentChallenge === 4) return;
    if (!hintText.hidden) {
        gameAudio.play('uiClick');
        hideHint();
        return;
    }

    gameAudio.play('hint');
    if (isLevel3) {
        scene.mission.hintsUsed += 1;
        scene.mission.checkpoint.hintsUsed = scene.mission.hintsUsed;
        void saveLevel3Checkpoint(scene.mission.checkpoint);
    }

    const hints = isLevel3
        ? getLevel3Hints(currentChallenge, latestState.step)
        : challengeDefinitions[currentChallenge].hints;
    if (!hints.length) return;
    activitySync?.recordHint();
    void activitySync?.flush();
    const currentHint = Math.min(hintIndex, hints.length - 1);
    hintText.textContent = hints[currentHint];
    hintText.hidden = false;
    hintButton.setAttribute('aria-expanded', 'true');
    hintButton.setAttribute('aria-label', 'Tutup hint');
    hintButtonLabel.textContent = 'Tutup';
    hintIndex = Math.min(currentHint + 1, hints.length - 1);
}

async function resetGame() {
    if (areControlsLocked()) return;
    operationInProgress = true;
    updateControls();

    try {
        await restartLevel({ message: 'Game diulang dari titik awal dengan HP penuh.' });
        autocomplete.hide();
        hideFeedback();
        renderGuide(true);
    } catch (error) {
        console.error('Game tidak dapat diulang.', error);
        showCodeError('Game belum berhasil diulang. Coba tekan Ulangi lagi.');
    } finally {
        operationInProgress = false;
        updateControls();
    }
}

function clearCode() {
    showCodeError();
    gameAudio.play('clear');
    editor.value = '';
    editor.scrollTop = 0;
    editor.scrollLeft = 0;
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    autocomplete.hide();
    editor.focus({ preventScroll: true });
    document.getElementById('editor-action-status').textContent = 'Semua kode di PyroPad sudah dihapus.';
}

// 5. Pasang semua tombol, lalu mulai game.
editor.addEventListener('input', updateLineNumbers);
editor.addEventListener('scroll', updateLineNumbers);
runButton.addEventListener('click', runCode);
resetButton.addEventListener('click', resetGame);
clearButton.addEventListener('click', clearCode);
hintButton.addEventListener('click', toggleHint);
mobileMapControlsToggle?.addEventListener('click', () => {
    const isOpen = mapControls.classList.toggle('is-mobile-open');
    mobileMapControlsToggle.setAttribute('aria-expanded', String(isOpen));
    mobileMapControlsToggle.setAttribute('aria-label', isOpen
        ? 'Tutup tombol bantuan peta'
        : 'Buka tombol bantuan peta');
});
feedbackOkButton.addEventListener('click', nextGuideMessage);
feedback.addEventListener('cancel', (event) => {
    event.preventDefault();
    void nextGuideMessage();
});
feedback.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
        event.preventDefault();
        feedbackOkButton.focus({ preventScroll: true });
    }
});
resultReplay.addEventListener('click', () => {
    gameAudio.play('uiClick');
    const url = new URL(window.location.href);
    url.searchParams.set('replay', '1');
    window.location.assign(url);
});
resultStarReplay.addEventListener('click', () => {
    gameAudio.play('uiClick');
    revealResultStars(Number(resultStarReplay.dataset.stars || 0), resultStarReplay.dataset.celebrate === 'true');
});
initGameAudioControls(document.getElementById('music-toggle'), document.getElementById('audio-toggle'));
updateLineNumbers();

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 500,
    parent: 'game-container',
    backgroundColor: '#222222',
    pixelArt: true,
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [scene],
};

window.pyroGame = new Phaser.Game(config);
