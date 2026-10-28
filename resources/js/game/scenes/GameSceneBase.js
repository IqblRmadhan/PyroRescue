import Phaser from 'phaser';
import { configureMapCamera, followMapPlayer } from '../world/MapCameraControls.js';

export const PLAYER_SCALE = 0.245;
export const PLAYER_SHADOW_OFFSET_Y = 4;
export const PLAYER_MOVE_DURATION = 230;
export const PUMP_DISPLAY_SIZE = 52;
export const WATER_LAYER_ALPHA = 0.84;
export const MARKER_FRAME_NAMES = Object.freeze([
    'pulse1', 'pulse2', 'pulse3', 'pulse4', 'pulse5', 'pulse6',
]);
export const PUMP_FRAME_NAMES = Object.freeze([
    'idle', 'start', 'stream', 'flow', 'slow', 'drop',
]);

const movementOffsets = Object.freeze({
    north: [0, -1],
    east: [1, 0],
    south: [0, 1],
    west: [-1, 0],
});

export default class GameSceneBase extends Phaser.Scene {
    constructor(sceneKey, {
        map,
        isWalkable,
        tileToWorld,
        playerAnimationPrefix,
        defaultDirection,
    }, {
        assetBaseUrl,
        onReady,
        onLoadError,
        onStateChange = () => {},
        onAudio = () => {},
        onDebugTeleport = () => {},
        debugTeleportEnabled = false,
    } = {}) {
        super(sceneKey);
        this.map = map;
        this.isWalkable = isWalkable;
        this.playerTileToWorld = tileToWorld;
        this.playerAnimationPrefix = playerAnimationPrefix;
        this.defaultDirection = defaultDirection;
        this.assetBaseUrl = assetBaseUrl;
        this.onReady = onReady;
        this.onLoadError = onLoadError;
        this.onStateChange = onStateChange;
        this.onAudio = onAudio;
        this.onDebugTeleport = onDebugTeleport;
        this.debugTeleportEnabled = debugTeleportEnabled;
    }

    registerAssetFrames(assets) {
        for (const [key, asset] of Object.entries(assets)) {
            const texture = this.textures.get(key);
            for (const [name, bounds] of Object.entries(asset.frames)) {
                const frame = texture.add(name, 0, ...bounds);
                const pivot = asset.pivots?.[name];
                if (frame && pivot) {
                    frame.customPivot = true;
                    [frame.pivotX, frame.pivotY] = pivot;
                }
            }
        }
    }

    loadAssetImages(assets) {
        for (const [key, asset] of Object.entries(assets)) {
            this.load.image(key, `${this.assetBaseUrl}/${asset.file}`);
        }
    }

    createPlayerObjects(position, direction, { shadowDepth = 8, playerDepth = 9 } = {}) {
        this.playerShadow = this.add.ellipse(
            position.x,
            position.y + PLAYER_SHADOW_OFFSET_Y,
            24,
            6,
            0x172b1b,
            0.24,
        ).setDepth(shadowDepth);
        this.player = this.add.sprite(
            position.x,
            position.y,
            'firefighterIdle',
            `idle-${direction}-1`,
        ).setOrigin(0.5, 0.9).setScale(PLAYER_SCALE).setDepth(playerDepth);
    }

    createPlayerAnimations(animations) {
        for (const [name, animation] of Object.entries(animations)) {
            const key = `${this.playerAnimationPrefix}-${name}`;
            if (this.anims.exists(key)) continue;

            const repeats = name.startsWith('walk') || name.startsWith('idle');
            this.anims.create({
                key,
                frames: animation.frames.map((frame) => ({ key: animation.texture, frame })),
                frameRate: name.startsWith('walk') ? 9 : name.startsWith('idle') ? 6 : 12,
                repeat: repeats ? -1 : 0,
            });
        }
    }

    createTextureAnimation(key, texture, frames, frameRate, repeat = -1) {
        if (this.anims.exists(key)) return;
        this.anims.create({
            key,
            frames: frames.map((frame) => ({ key: texture, frame })),
            frameRate,
            repeat,
        });
    }

    configureCamera() {
        configureMapCamera(this, this.map);
    }

    followPlayer(position = null) {
        return followMapPlayer(this, position);
    }

    getDirectionTo(target) {
        const horizontal = target.column < this.playerColumn
            ? 'west'
            : target.column > this.playerColumn ? 'east' : '';
        const vertical = target.row < this.playerRow
            ? 'north'
            : target.row > this.playerRow ? 'south' : '';
        return vertical && horizontal ? `${vertical}-${horizontal}` : vertical || horizontal;
    }

    getPlayerAnimationDirection(direction) {
        return direction.includes('-') ? direction.split('-')[1] : direction;
    }

    syncPlayerShadow() {
        this.playerShadow?.setPosition(this.player.x, this.player.y + PLAYER_SHADOW_OFFSET_Y);
    }

    setPlayerIdle(direction) {
        this.direction = direction;
        const animationDirection = this.getPlayerAnimationDirection(direction);
        this.player.play(`${this.playerAnimationPrefix}-idle-${animationDirection}`, true)
            .setOrigin(0.5, 0.9)
            .setScale(PLAYER_SCALE);
        this.syncPlayerShadow();
    }

    positionPlayer(column, row) {
        const position = this.playerTileToWorld(column, row);
        this.playerColumn = column;
        this.playerRow = row;
        this.player.setPosition(position.x, position.y);
        this.syncPlayerShadow();
        return position;
    }

    async move(direction) {
        const [columnOffset, rowOffset] = movementOffsets[direction];
        const column = this.playerColumn + columnOffset;
        const row = this.playerRow + rowOffset;
        this.direction = direction;

        if (!this.isWalkable(column, row)) {
            this.onAudio('blocked');
            this.setPlayerIdle(direction);
            return false;
        }

        const target = this.playerTileToWorld(column, row);
        this.onAudio('step');
        this.player.play(`${this.playerAnimationPrefix}-walk-${direction}`, true)
            .setOrigin(0.5, 0.9)
            .setScale(PLAYER_SCALE);
        await new Promise((resolve) => this.tweens.add({
            targets: this.player,
            x: target.x,
            y: target.y,
            duration: PLAYER_MOVE_DURATION,
            ease: 'Linear',
            onUpdate: () => this.syncPlayerShadow(),
            onComplete: resolve,
        }));
        this.playerColumn = column;
        this.playerRow = row;
        this.setPlayerIdle(direction);
        this.publishState();
        return true;
    }

    teleportForTesting(column, row) {
        this.tweens.killTweensOf(this.player);
        const position = this.positionPlayer(column, row);
        this.setPlayerIdle(this.direction ?? this.defaultDirection);
        this.publishState();
        this.followPlayer(position);
    }

    playPlayerAnimation(name) {
        return new Promise((resolve) => {
            this.player.once(Phaser.Animations.Events.ANIMATION_COMPLETE, resolve);
            this.player.play(`${this.playerAnimationPrefix}-${name}`, true).setOrigin(0.5, 0.9);
            const scale = name.startsWith('spray-')
                ? PLAYER_SCALE * 1.1 * 260 / this.player.frame.height
                : PLAYER_SCALE;
            this.player.setScale(scale);
        });
    }

    wait(duration) {
        return new Promise((resolve) => this.time.delayedCall(duration, resolve));
    }
}
