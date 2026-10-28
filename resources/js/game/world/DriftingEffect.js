export function createDriftingEffectSprites(scene, layout, textureKey, configureSprite = () => {}) {
    return layout.map((item, index) => {
        const sprite = scene.add.image(item.x, item.y, textureKey)
            .setScale(item.scaleX, item.scaleY)
            .setTint(item.tint)
            .setAlpha(item.alpha)
            .setFlipX(item.flipX ?? index % 2 === 1);
        configureSprite(sprite, item);

        scene.tweens.add({
            targets: sprite,
            x: item.x + item.driftX,
            y: item.y + item.driftY,
            duration: item.duration,
            delay: item.delay ?? 0,
            ease: 'Sine.inOut',
            yoyo: true,
            repeat: -1,
        });
        return sprite;
    });
}
