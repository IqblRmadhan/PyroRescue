import test from 'node:test';
import assert from 'node:assert/strict';
import { createDriftingEffectSprites } from '../../resources/js/game/world/DriftingEffect.js';

test('drifting effects share sprite setup and looping tween behavior', () => {
    const tweens = [];
    const sprites = [];
    const scene = {
        add: {
            image(x, y, texture) {
                const sprite = {
                    x, y, texture,
                    setScale(scaleX, scaleY) { this.scaleX = scaleX; this.scaleY = scaleY; return this; },
                    setTint(tint) { this.tint = tint; return this; },
                    setAlpha(alpha) { this.alpha = alpha; return this; },
                    setFlipX(flipX) { this.flipX = flipX; return this; },
                };
                sprites.push(sprite);
                return sprite;
            },
        },
        tweens: { add(config) { tweens.push(config); } },
    };
    const layout = [
        { x: 10, y: 20, scaleX: 2, scaleY: 1, tint: 0xabcdef, alpha: 0.5,
            driftX: 4, driftY: -3, duration: 900 },
        { x: 30, y: 40, scaleX: 1, scaleY: 0.5, tint: 0xffffff, alpha: 0.8,
            driftX: -2, driftY: 1, duration: 1200, delay: 100, flipX: false },
    ];

    const result = createDriftingEffectSprites(scene, layout, 'fog', (sprite, item) => {
        sprite.layer = item.x;
    });

    assert.deepEqual(result, sprites);
    assert.equal(sprites[0].flipX, false);
    assert.equal(sprites[1].flipX, false);
    assert.equal(sprites[0].layer, 10);
    assert.deepEqual(tweens.map(({ x, y, duration, delay, yoyo, repeat }) => (
        { x, y, duration, delay, yoyo, repeat }
    )), [
        { x: 14, y: 17, duration: 900, delay: 0, yoyo: true, repeat: -1 },
        { x: 28, y: 41, duration: 1200, delay: 100, yoyo: true, repeat: -1 },
    ]);
});
