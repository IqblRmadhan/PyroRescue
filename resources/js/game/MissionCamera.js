import { level1Map } from './Level1Map.js';
import { hideMissionLabels, showMissionLabelForTarget } from './PumpLabel.js';

export function getMissionCameraTarget(level, challenge, scene, state = {}) {
    if (level === 1) return [null, level1Map.waterAction, level1Map.post1Action,
        level1Map.post2Action, level1Map.finish][challenge];
    if (level === 3) return scene.activeStep?.target;

    const requiredWater = state.requiredWater ?? scene.definitions?.[challenge]?.requiredWater ?? 0;
    const currentWater = state.water ?? scene.water ?? 0;
    if ((challenge === 1 || challenge >= 3) && currentWater < requiredWater) {
        const pump = challenge >= 3 ? scene.map.evaluationPump : scene.map.pump;
        return pump?.action;
    }

    return scene.map.fires[challenge]?.action;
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
    camera.pan(target.column * 40 + 20, target.row * 40 + 20,
        panDuration, 'Sine.easeInOut', true);

    scene.missionCameraReturnEvent = scene.time.delayedCall(panDuration + holdDuration, () => {
        if (scene.missionCameraFocusToken !== focusToken) return;

        hideMissionLabels(scene);
        camera.panEffect.reset();
        camera.pan(scene.player.x, scene.player.y, panDuration, 'Sine.easeInOut', true);
        scene.missionCameraReturnEvent = null;
        scene.missionCameraFollowEvent = scene.time.delayedCall(panDuration, () => {
            if (scene.missionCameraFocusToken !== focusToken) return;

            camera.startFollow(scene.player, true, 0.09, 0.09);
            scene.missionCameraFollowEvent = null;
            scene.missionCameraFocusToken = null;
            scene.missionCameraActive = false;
            onComplete();
        });
    });

    return true;
}
