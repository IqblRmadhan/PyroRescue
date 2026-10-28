import challenges from './Level3Challenges.js';
import { level3Map } from './Level3Map.js';

function setPosition(mission, target) {
    mission.column = target.column;
    mission.row = target.row;
}

function applyStepResult(mission) {
    const challenge = Number(mission.challenge);
    const step = Number(mission.step);

    if (challenge === 1 && step === 1) mission.water = 4;
    if (challenge === 1 && step === 2) setPosition(mission, { column: 26, row: 18 });
    if (challenge === 1 && step === 3) {
        mission.sprays[1] = 2;
        mission.water = 2;
    }
    if (challenge === 1 && step === 4) mission.following = 1;

    if (challenge === 2 && step === 1) setPosition(mission, { column: 21, row: 24 });
    if (challenge === 2 && step === 2) mission.water = 5;
    if (challenge === 2 && step === 3) {
        mission.sprays[2] = 3;
        mission.water = 2;
    }
    if (challenge === 2 && step === 4) mission.following = 2;

    if (challenge === 3 && step === 1) setPosition(mission, { column: 22, row: 12 });
    if (challenge === 3 && step === 2) setPosition(mission, level3Map.evaluationStart);
    if (challenge === 3 && step === 3) mission.water = 5;

    if (challenge === 4 && step === 1) {
        mission.sprays[4] = 4;
        mission.water = 1;
        mission.following = 4;
        mission.evaluationPassed = true;
    }

    const delivery = (challenge === 1 && step === 5)
        || (challenge === 2 && step === 5)
        || (challenge === 4 && step === 2);
    if (delivery) {
        mission.following ??= mission.fireNumber;
        mission.deliver();
    }
}

// Debug hanya mengubah state dunia yang seharusnya dihasilkan oleh submisi aktif.
// Penyimpanan akun tetap ditangani dan dinonaktifkan oleh main.js saat mode ini dipakai.
export function skipLevel3Mission(mission) {
    const definition = challenges[mission.challenge];
    const activeStep = definition?.steps[mission.step];
    if (!activeStep) return { challengeComplete: true, skippedStep: null };

    setPosition(mission, activeStep.target);
    applyStepResult(mission);
    mission.step += 1;
    if (mission.step < definition.steps.length) mission.saveCheckpoint();

    return {
        challengeComplete: mission.step >= definition.steps.length,
        skippedStep: activeStep.label,
    };
}
