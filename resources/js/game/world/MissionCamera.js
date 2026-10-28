import { level1Map } from '../levels/level1/Level1Map.js';
import { needsLevel2Water } from '../levels/level2/Level2Challenges.js';
import { tileToWorld } from './MapGrid.js';
import { followMapPlayer } from './MapCameraControls.js';
import { hideMissionLabels, showMissionLabelForTarget } from './PumpLabel.js';

export function getMissionCameraTarget(level, challenge, scene, state = {}) {
    if (level === 1) return [null, level1Map.waterAction, level1Map.post1Action,
        level1Map.post2Action, level1Map.finish][challenge];
    if (level === 3) return scene.activeStep?.target;
    if (challenge === 4 && state.fireOut) return scene.map.finish;

    const hasCurrentWater = Number.isFinite(state.water) || Number.isFinite(scene.water);
    const currentWater = state.water ?? scene.water ?? 0;
    const sprays = state.sprays ?? scene.sprays ?? 0;
    if (hasCurrentWater && needsLevel2Water(challenge, currentWater, sprays, scene.definitions)) {
        const pump = challenge >= 3 ? scene.map.evaluationPump : scene.map.pump;
        return pump?.action;
    }

    return scene.map.fires[challenge]?.action;
}

export function getOpeningMissionCameraTarget(level, challenge, scene) {
    if (level !== 3) return null;

    const stepIndex = scene.mission?.step ?? 0;
    if (challenge === 1 && stepIndex === 0) return scene.map.post;

    return scene.activeStep?.target ?? null;
}

export function shouldFocusLevel2ObjectiveAfterWaterChange(
    challenge,
    initialWater,
    currentWater,
    sprays = 0,
    definitions,
) {
    return needsLevel2Water(challenge, initialWater, sprays, definitions)
        && !needsLevel2Water(challenge, currentWater, sprays, definitions);
}

// Sorot tujuan sebentar, lalu kembalikan pandangan ke posisi pemain.
export function focusMissionTarget(scene, target, reducedMotion = false, onComplete = () => {}, holdDuration = 2000) {
    if (!target) return false;

    const camera = scene.cameras.main;
    const panDuration = reducedMotion ? 0 : 850;
    const focusToken = {};

    scene.missionCameraReturnEvent?.remove(false);
    scene.missionCameraFollowEvent?.remove(false);
    scene.missionCameraFocusToken = focusToken;
    scene.missionCameraActive = true;
    showMissionLabelForTarget(scene, target);
    camera.stopFollow();
    camera.panEffect.reset();
    const targetPosition = tileToWorld(target.column, target.row, scene.map?.tileSize);
    camera.pan(targetPosition.x, targetPosition.y,
        panDuration, 'Sine.easeInOut', true);

    scene.missionCameraReturnEvent = scene.time.delayedCall(panDuration + holdDuration, () => {
        if (scene.missionCameraFocusToken !== focusToken) return;

        hideMissionLabels(scene);
        camera.panEffect.reset();
        camera.pan(scene.player.x, scene.player.y, panDuration, 'Sine.easeInOut', true);
        scene.missionCameraReturnEvent = null;
        scene.missionCameraFollowEvent = scene.time.delayedCall(panDuration, () => {
            if (scene.missionCameraFocusToken !== focusToken) return;

            followMapPlayer(scene);
            scene.missionCameraFollowEvent = null;
            scene.missionCameraFocusToken = null;
            scene.missionCameraActive = false;
            onComplete();
        });
    });

    return true;
}
