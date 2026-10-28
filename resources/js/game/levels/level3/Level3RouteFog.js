import { createDriftingEffectSprites } from '../../world/DriftingEffect.js';

export const level3RouteFogTextureKey = 'level3-route-fog-cloud';

export function isLevel3RouteFogTile(column, row, phase = 'lower') {
    if (phase === 'upper-right') {
        return (column === 24 && row >= 8 && row <= 11)
            || (row === 12 && column >= 25 && column <= 32);
    }
    return column === 24 && row >= 15 && row <= 17;
}

export function shouldBlockLevel3RouteFog(challenge, phase = Number(challenge) >= 3 ? 'upper-right' : 'lower') {
    const challengeNumber = Number(challenge);
    return ([1, 2].includes(challengeNumber) && phase === 'lower')
        || ([3, 4].includes(challengeNumber) && phase === 'upper-right');
}

// Kabut dibuat rendah dan memanjang agar terasa menutup jalan, bukan menjadi
// awan langit seperti Level 1. Jumlah sprite sengaja sedikit agar tetap ringan.
export const level3RouteFogLayout = Object.freeze([
    { layer: 'back', x: 805, y: 626, scaleX: 0.88, scaleY: 0.58, alpha: 0.34, tint: 0xb8cdcc, driftX: 14, driftY: -4, duration: 4300, delay: 0, flipX: false },
    { layer: 'back', x: 955, y: 614, scaleX: 1.02, scaleY: 0.66, alpha: 0.42, tint: 0xc7d8d5, driftX: -12, driftY: 5, duration: 5100, delay: 380, flipX: true },
    { layer: 'back', x: 1115, y: 632, scaleX: 0.92, scaleY: 0.60, alpha: 0.35, tint: 0xaec5c5, driftX: 16, driftY: -3, duration: 4700, delay: 720, flipX: false },
    { layer: 'front', x: 820, y: 682, scaleX: 1.02, scaleY: 0.76, alpha: 0.58, tint: 0xd6e2df, driftX: -10, driftY: 4, duration: 3600, delay: 260, flipX: true },
    { layer: 'front', x: 982, y: 671, scaleX: 1.18, scaleY: 0.84, alpha: 0.70, tint: 0xe3ebe6, driftX: 12, driftY: -5, duration: 4000, delay: 0, flipX: false },
    { layer: 'front', x: 1145, y: 686, scaleX: 1.00, scaleY: 0.73, alpha: 0.56, tint: 0xcbdad7, driftX: -15, driftY: 4, duration: 4500, delay: 540, flipX: true },
    { layer: 'wisp', x: 890, y: 724, scaleX: 0.68, scaleY: 0.34, alpha: 0.30, tint: 0x91acad, driftX: 18, driftY: -3, duration: 5200, delay: 900, flipX: false },
    { layer: 'wisp', x: 1080, y: 718, scaleX: 0.74, scaleY: 0.38, alpha: 0.28, tint: 0x9db5b5, driftX: -17, driftY: 3, duration: 5600, delay: 1200, flipX: true },
]);

// Dua kelompok baru menutup jalur atas dan sisi kanan persimpangan setelah C2.
export const level3RouteFogUpperRightLayout = Object.freeze([
    { ...level3RouteFogLayout[0], x: 940, y: 350 },
    { ...level3RouteFogLayout[1], x: 990, y: 390 },
    { ...level3RouteFogLayout[2], x: 950, y: 430 },
    { ...level3RouteFogLayout[3], x: 1010, y: 465 },
    { ...level3RouteFogLayout[4], x: 1050, y: 490 },
    { ...level3RouteFogLayout[5], x: 1130, y: 510 },
    { ...level3RouteFogLayout[6], x: 1210, y: 490 },
    { ...level3RouteFogLayout[7], x: 1290, y: 515 },
]);

export const level3RouteFogCameraTargets = Object.freeze({
    lower: { column: 24, row: 16 },
    upperRight: { column: 24, row: 12 },
});

function createRouteFogTexture(scene) {
    if (scene.textures.exists(level3RouteFogTextureKey)) return;

    const texture = scene.textures.createCanvas(level3RouteFogTextureKey, 176, 72);
    const context = texture.getContext();
    const silhouette = [
        [0, 64, 112], [8, 40, 136], [16, 24, 152], [24, 8, 168],
        [32, 0, 176], [40, 8, 168], [48, 24, 152], [56, 48, 128],
        [64, 72, 104],
    ];

    context.fillStyle = '#91aaab';
    for (const [y, left, right] of silhouette) context.fillRect(left, y, right - left, 8);

    // Lapisan terang membentuk gumpalan, sedangkan dasar gelap memberi kesan asap.
    context.fillStyle = '#dce7e3';
    for (const [y, left, right] of silhouette.slice(0, 6)) {
        context.fillRect(left + 12, y, Math.max(8, right - left - 28), 8);
    }
    context.fillStyle = '#6f8d90';
    context.fillRect(40, 48, 96, 8);
    context.fillRect(64, 56, 56, 8);

    // Celah pixel membuat siluet tidak sama dengan awan Level 1 yang utuh.
    context.clearRect(24, 32, 16, 8);
    context.clearRect(136, 40, 16, 8);
    texture.refresh();
}

export function createLevel3RouteFog(scene) {
    createRouteFogTexture(scene);
    const lowerSprites = createDriftingEffectSprites(
        scene,
        level3RouteFogLayout,
        level3RouteFogTextureKey,
        (sprite, puff) => { sprite.routeFogLayer = puff.layer; },
    );
    const upperRightSprites = createDriftingEffectSprites(
        scene,
        level3RouteFogUpperRightLayout,
        level3RouteFogTextureKey,
        (sprite, puff) => { sprite.routeFogLayer = puff.layer; },
    );
    const lower = scene.add.container(0, 0, lowerSprites);
    const upperRight = scene.add.container(0, 0, upperRightSprites).setVisible(false);
    const container = scene.add.container(0, 0, [lower, upperRight]).setDepth(11);
    container.routeFogPhase = 'lower';
    container.setPhase = (phase) => {
        container.routeFogPhase = phase;
        lower.setVisible(phase === 'lower');
        upperRight.setVisible(phase === 'upper-right');
        return container;
    };
    container.transitionTo = (phase, duration = 900) => {
        if (duration <= 0) return container.setAlpha(1).setVisible(true).setPhase(phase);
        return container.fadeOut(Math.floor(duration / 2), () => {
            container.setPhase(phase);
            container.fadeIn(Math.ceil(duration / 2));
        });
    };
    container.fadeOut = (duration = 500, onComplete = () => {}) => {
        if (duration <= 0) {
            container.setAlpha(0).setVisible(false);
            onComplete();
            return container;
        }
        scene.tweens.add({
            targets: container, alpha: 0, duration, ease: 'Sine.inOut',
            onComplete: () => {
                container.setVisible(false);
                onComplete();
            },
        });
        return container;
    };
    container.fadeIn = (duration = 500, onComplete = () => {}) => {
        container.setAlpha(0).setVisible(true);
        if (duration <= 0) {
            container.setAlpha(1);
            onComplete();
            return container;
        }
        scene.tweens.add({
            targets: container, alpha: 1, duration, ease: 'Sine.inOut', onComplete,
        });
        return container;
    };
    return container;
}
