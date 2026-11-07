export const movingCloudLayout = Object.freeze([
    [120, 70, 1.05],
    [510, 155, 1.2],
    [940, 85, 0.95],
    [1350, 175, 1.1],
    [320, 500, 0.9],
    [880, 680, 0.85],
]);

export const MOVING_CLOUD_DEPTH = 10.5;

const cloudTextureKey = 'sky-moving-cloud';

function createCloudTexture(scene) {
    if (scene.textures.exists(cloudTextureKey)) return;

    const texture = scene.textures.createCanvas(cloudTextureKey, 224, 96);
    const context = texture.getContext();
    const rows = [
        [8, 88, 136], [16, 64, 152], [24, 48, 176], [32, 32, 192],
        [40, 16, 208], [48, 8, 216], [56, 16, 208], [64, 32, 200],
        [72, 48, 184], [80, 72, 160],
    ];

    context.fillStyle = '#d8e8e9';
    for (const [y, left, right] of rows) {
        context.fillRect(left, y, right - left, 8);
    }

    context.fillStyle = '#fffdf2';
    for (const [y, left, right] of rows.slice(0, 7)) {
        context.fillRect(left + 8, y, right - left - 24, 8);
    }

    texture.refresh();
}

export function getWrappedCloudX(x, mapWidth) {
    return x > mapWidth + 150 ? -150 : x;
}

export function createMovingClouds(scene, map) {
    createCloudTexture(scene);

    const clouds = movingCloudLayout.map(([x, y, scale], index) => ({
        image: scene.add.image(x, y, cloudTextureKey)
            .setScale(scale).setAlpha(0.3).setDepth(MOVING_CLOUD_DEPTH),
        shadow: scene.add.image(x + 50, y + 64, cloudTextureKey)
            .setScale(scale).setTint(0x12373a).setAlpha(0.25).setDepth(4),
        speed: 18 + index * 1.5,
        baseY: y,
        phase: index,
    }));
    let elapsed = 0;

    function update(delta = 0) {
        const safeDelta = Number.isFinite(delta) ? delta : 0;
        const seconds = Math.min(safeDelta, 100) / 1000;
        elapsed += seconds;

        for (const cloud of clouds) {
            cloud.image.x = getWrappedCloudX(cloud.image.x + cloud.speed * seconds, map.width);
            cloud.image.y = cloud.baseY + Math.sin(elapsed * 0.55 + cloud.phase) * 7;
            cloud.shadow.setPosition(cloud.image.x + 50, cloud.image.y + 64);
        }
    }

    update(0);
    return { update };
}
