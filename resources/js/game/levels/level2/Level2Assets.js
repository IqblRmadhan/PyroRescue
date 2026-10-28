import { level1Assets } from '../level1/Level1Assets.js';
import { addMapImageLayer } from '../../world/MapImageLayer.js';

// Setiap PNG berisi empat frame api dan satu frame padam, masing-masing 200 x 200.
const fireFrames = {
    fire1: [0, 0, 200, 200], fire2: [200, 0, 200, 200],
    fire3: [400, 0, 200, 200], fire4: [600, 0, 200, 200],
    extinguished: [800, 0, 200, 200],
};

export const level2Assets = {
    waterTerrain: level1Assets.waterTerrain,
    firefighterWalk: level1Assets.firefighterWalk,
    firefighterIdle: level1Assets.firefighterIdle,
    firefighterSprayDry: level1Assets.firefighterSprayDry,
    firefighterRespawn: level1Assets.firefighterRespawn,
    actionMarker: level1Assets.actionMarker,
    waterPumpAction: level1Assets.waterPumpAction,
    waterPump: level1Assets.waterPump,
    fireC1: { file: 'objects/LEVEL2-C1.webp', frames: fireFrames },
    fireC2: { file: 'objects/LEVEL2-C2.webp', frames: fireFrames },
    fireC3: { file: 'objects/LEVEL2-C3.webp', frames: fireFrames },
    fireEval: { file: 'objects/LEVEL2-EVAL.webp', frames: fireFrames },
};

export const level2MapImage = 'maps/level2-map.webp';
export const level2MapForegroundImage = 'maps/level2-maps.webp';
export const level2MapShadowImage = 'maps/shadow_level2.webp';

export function getLevel2MapForegroundImage(sceneKey) {
    return sceneKey === 'Level2Scene' ? level2MapForegroundImage : null;
}

export function addLevel2MapShadow(scene, width, height) {
    return addMapImageLayer(scene, 'level2Shadow', width, height);
}

export function addLevel2MapForeground(scene, width, height) {
    return addMapImageLayer(scene, 'level2Foreground', width, height, 6);
}
