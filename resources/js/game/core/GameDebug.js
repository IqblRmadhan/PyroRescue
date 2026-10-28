import level2Challenges, { getLevel2WaterTarget } from '../levels/level2/Level2Challenges.js';
import { level1Map } from '../levels/level1/Level1Map.js';
import { level2Map } from '../levels/level2/Level2Map.js';

function isAt(state, target) {
    return state.playerColumn === target.column && state.playerRow === target.row;
}

function moveTo(state, target) {
    state.playerColumn = target.column;
    state.playerRow = target.row;
}

export function skipLevel1Mission(state) {
    const challenge = Number(state.challengeNumber);
    if (challenge === 1) {
        if (!isAt(state, level1Map.waterAction)) {
            moveTo(state, level1Map.waterAction);
            return { challengeComplete: false, skippedStep: 'Pergi ke pompa air' };
        }
        state.water = 3;
        return { challengeComplete: true, skippedStep: 'Ambil 3 unit air' };
    }
    if (challenge === 2) {
        if (!isAt(state, level1Map.post1Action)) {
            moveTo(state, level1Map.post1Action);
            return { challengeComplete: false, skippedStep: 'Pergi ke Pos 1' };
        }
        state.water = 5;
        return { challengeComplete: true, skippedStep: 'Tambah air menjadi 5 unit' };
    }
    if (challenge === 3) {
        if (!isAt(state, level1Map.post2Action)) {
            moveTo(state, level1Map.post2Action);
            return { challengeComplete: false, skippedStep: 'Pergi ke Pos 2' };
        }
        state.postWater = 5;
        state.water = 0;
        state.hasDeliveredWater = true;
        return { challengeComplete: true, skippedStep: 'Serahkan air ke Pos 2' };
    }

    moveTo(state, level1Map.finish);
    return { challengeComplete: true, skippedStep: 'Capai FINISH' };
}

export function skipLevel2Mission(state, definitions = level2Challenges, map = level2Map) {
    const challenge = Number(state.challengeNumber);
    const fire = map.fires[challenge];
    const pump = challenge >= 3 ? map.evaluationPump : map.pump;
    const requiredWater = getLevel2WaterTarget(challenge, definitions);

    if (state.sprays < definitions[challenge].requiredWater && state.water < requiredWater) {
        if (!isAt(state, pump.action)) {
            moveTo(state, pump.action);
            return { challengeComplete: false, skippedStep: 'Pergi ke pompa air' };
        }
        state.water = requiredWater;
        return { challengeComplete: false, skippedStep: `Isi ${requiredWater} unit air` };
    }
    if (state.sprays < definitions[challenge].requiredWater && !isAt(state, fire.action)) {
        moveTo(state, fire.action);
        return { challengeComplete: false, skippedStep: 'Pergi ke titik api' };
    }
    if (state.sprays < definitions[challenge].requiredWater) {
        const remaining = definitions[challenge].requiredWater - state.sprays;
        state.sprays = definitions[challenge].requiredWater;
        state.water = Math.max(0, state.water - remaining);
        return {
            challengeComplete: challenge < 4,
            skippedStep: `Padamkan api dengan ${remaining} semprotan`,
        };
    }

    moveTo(state, map.finish);
    return { challengeComplete: true, skippedStep: 'Capai FINISH' };
}
