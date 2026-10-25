export const level3ObservationSmokeTextureKey = 'level3-observation-smoke';

// Asap berkumpul di sekitar kebakaran kedua. Bentuknya lebih rapat daripada
// kabut jalur Challenge 1 karena hanya berfungsi sebagai pengungkapan lokasi.
export const level3ObservationSmokeLayout = Object.freeze([
    { x: 928, y: 975, scaleX: 0.70, scaleY: 0.58, alpha: 0.52, tint: 0x87999a, driftX: -8, driftY: -9, duration: 3300 },
    { x: 995, y: 958, scaleX: 0.82, scaleY: 0.66, alpha: 0.68, tint: 0xa7b4b1, driftX: 9, driftY: -12, duration: 3700 },
    { x: 1058, y: 982, scaleX: 0.68, scaleY: 0.56, alpha: 0.50, tint: 0x7e9294, driftX: -7, driftY: -8, duration: 3500 },
    { x: 956, y: 1030, scaleX: 0.88, scaleY: 0.62, alpha: 0.72, tint: 0xb9c2bd, driftX: 10, driftY: -10, duration: 3900 },
    { x: 1035, y: 1042, scaleX: 0.76, scaleY: 0.58, alpha: 0.62, tint: 0x929f9d, driftX: -9, driftY: -11, duration: 4100 },
]);

export function shouldShowLevel3ObservationSmoke(challenge, step) {
    return Number(challenge) === 2 && Number(step) === 0;
}

export function shouldRevealLevel3ObservedFire(challenge, previousStep, currentStep) {
    return Number(challenge) === 2 && Number(previousStep) === 0 && Number(currentStep) === 1;
}

function createSmokeTexture(scene) {
    if (scene.textures.exists(level3ObservationSmokeTextureKey)) return;

    const texture = scene.textures.createCanvas(level3ObservationSmokeTextureKey, 112, 72);
    const context = texture.getContext();
    context.fillStyle = '#718688';
    context.fillRect(16, 40, 88, 20);
    context.fillRect(28, 24, 68, 32);
    context.fillStyle = '#b8c3bf';
    context.fillRect(8, 40, 32, 16);
    context.fillRect(24, 16, 32, 32);
    context.fillRect(48, 8, 32, 48);
    context.fillRect(72, 24, 32, 32);
    context.clearRect(16, 48, 12, 8);
    context.clearRect(84, 32, 12, 8);
    texture.refresh();
}

export function createLevel3ObservationSmoke(scene) {
    createSmokeTexture(scene);
    const sprites = level3ObservationSmokeLayout.map((puff, index) => {
        const sprite = scene.add.image(puff.x, puff.y, level3ObservationSmokeTextureKey)
            .setScale(puff.scaleX, puff.scaleY)
            .setTint(puff.tint)
            .setAlpha(puff.alpha)
            .setFlipX(index % 2 === 1);
        scene.tweens.add({
            targets: sprite,
            x: puff.x + puff.driftX,
            y: puff.y + puff.driftY,
            duration: puff.duration,
            ease: 'Sine.inOut',
            yoyo: true,
            repeat: -1,
        });
        return sprite;
    });

    return scene.add.container(0, 0, sprites).setDepth(11).setVisible(false);
}

export function revealLevel3ObservationSmoke(scene, smoke, reducedMotion = false) {
    if (!smoke?.visible) return false;

    scene.observationSmokeRevealEvent?.remove(false);
    const delay = reducedMotion ? 0 : 900;
    const duration = reducedMotion ? 180 : 800;
    scene.observationSmokeRevealEvent = scene.time.delayedCall(delay, () => {
        scene.observationSmokeRevealEvent = null;
        scene.tweens.add({
            targets: smoke,
            alpha: 0,
            duration,
            ease: 'Sine.easeInOut',
            onComplete: () => smoke.setVisible(false),
        });
    });
    return true;
}
