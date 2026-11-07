import { level1Map } from './Level1Map.js';
import { createMovingClouds } from '../../world/MovingClouds.js';

// Tekstur kecil dibuat sekali, lalu dipakai ulang oleh semua awan dan asap.
function createTexture(scene, key, width, height, puffs) {
    if (scene.textures.exists(key)) return;

    const texture = scene.textures.createCanvas(key, width, height);
    const context = texture.getContext();

    for (const [x, y, radius] of puffs) {
        const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        gradient.addColorStop(0.45, 'rgba(255, 255, 255, 0.55)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        context.fillStyle = gradient;
        context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    texture.refresh();
}

export function createLevel1Atmosphere(scene) {
    const movingClouds = createMovingClouds(scene, level1Map);
    createTexture(scene, 'level1-smoke', 64, 64, [[32, 32, 31]]);

    // Dua sumber di lahan terbakar; satu kepulan kecil dari kendaraan pemadam.
    const sources = [
        { x: 1250, y: 292, rise: 125, drift: 38, scale: 1.3, alpha: 0.21 },
        { x: 1310, y: 345, rise: 145, drift: 24, scale: 1.3, alpha: 0.18 },
        { x: 83, y: 1045, rise: 70, drift: -25, scale: 0.65, alpha: 0.26 },
    ];
    const smoke = sources.flatMap((source) => (
        Array.from({ length: 5 }, (_, index) => ({
            image: scene.add.image(source.x, source.y, 'level1-smoke')
                .setTint(0xaeb6b3).setAlpha(0).setDepth(12),
            source,
            age: index / 5,
        }))
    ));

    // Scene mengelola umur sprite; tidak ada timer DOM atau objek yang terus bertambah.
    function update(delta) {
        movingClouds.update(delta);
        const seconds = Math.min(delta, 100) / 1000;

        for (const puff of smoke) {
            puff.age = (puff.age + seconds / 7) % 1;
            const { source, age } = puff;
            puff.image.setPosition(
                source.x + source.drift * age + Math.sin(age * Math.PI * 2) * 5,
                source.y - source.rise * age,
            );
            puff.image.setScale(source.scale * (0.2 + age));
            puff.image.setAlpha(Math.sin(age * Math.PI) * source.alpha);
        }
    }

    update(0);
    return { update };
}
