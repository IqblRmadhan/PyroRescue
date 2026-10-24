import Phaser from 'phaser';
import { enableDebugTeleport } from '../DebugTeleport.js';
import { firefighterAnimations } from '../Level1Assets.js';
import {
    addLevel2MapForeground,
    addLevel2MapShadow,
    getLevel2MapForegroundImage,
    level2Assets,
    level2MapImage,
    level2MapShadowImage,
} from '../Level2Assets.js';
import {
    getMapGridStyle,
    getLevel2FinishVisual,
    isLevel2Walkable,
    level2Map,
    level2TileToWorld,
    level2WorldToTile,
} from '../Level2Map.js';
import { enableMapCameraControls } from '../MapCameraControls.js';
import { addFinishTile, getChallengeMarkerStyle, getMarkerTexture, showChallengeMarker } from '../MapMarkers.js';
import { addFireLabel, addPumpLabel, registerMissionLabel } from '../PumpLabel.js';
import challenges, {
    canBeginLevel2Spraying,
    getFirePresentation,
    getPumpAnimationCycleCount,
    isPlayerNearBurningFire,
} from '../Level2Challenges.js';

const playerScale = 0.245;
// Air sedikit tembus pandang agar bayangan tepi sungai di bawahnya tetap terlihat.
const waterLayerAlpha = 0.84;

export default class Level2Scene extends Phaser.Scene {
    constructor({
        assetBaseUrl,
        onReady,
        onLoadError,
        onStateChange = () => {},
        onAudio = () => {},
        onDebugTeleport = () => {},
    }, settings = {}) {
        super(settings.sceneKey ?? 'Level2Scene');
        // Level 3 memakai kembali rendering, gerakan, pompa, dan animasi Level 2.
        this.map = settings.map ?? level2Map;
        this.definitions = settings.challenges ?? challenges;
        this.assets = settings.assets ?? level2Assets;
        this.mapImage = settings.mapImage ?? level2MapImage;
        this.mapShadowImage = settings.mapShadowImage ?? level2MapShadowImage;
        this.mapForegroundImage = settings.mapForegroundImage === undefined
            ? getLevel2MapForegroundImage(settings.sceneKey ?? 'Level2Scene')
            : settings.mapForegroundImage;
        this.isWalkable = settings.isWalkable ?? isLevel2Walkable;
        this.debugWorldToTile = settings.worldToTile ?? level2WorldToTile;
        this.debugIsWalkable = settings.debugIsWalkable ?? this.isWalkable;
        this.assetBaseUrl = assetBaseUrl;
        this.onReady = onReady;
        this.onLoadError = onLoadError;
        this.onStateChange = onStateChange;
        this.onAudio = onAudio;
        this.onDebugTeleport = onDebugTeleport;
        this.challengeNumber = 1;
        this.sprays = 0;
        this.water = 0;
    }

    preload() {
        this.loadFailed = false;
        this.load.on('loaderror', () => {
            this.loadFailed = true;
            this.onLoadError();
        });
        for (const [key, asset] of Object.entries(this.assets)) {
            this.load.image(key, `${this.assetBaseUrl}/${asset.file}`);
        }
        this.load.image('level2Map', `${this.assetBaseUrl}/${this.mapImage}`);
        this.load.image('level2Shadow', `${this.assetBaseUrl}/${this.mapShadowImage}`);
        if (this.mapForegroundImage) {
            this.load.image('level2Foreground', `${this.assetBaseUrl}/${this.mapForegroundImage}`);
        }
    }

    create() {
        if (this.loadFailed) return;
        for (const [key, asset] of Object.entries(this.assets)) {
            const texture = this.textures.get(key);
            for (const [name, bounds] of Object.entries(asset.frames)) {
                const frame = texture.add(name, 0, ...bounds);
                if (frame && asset.pivots?.[name]) {
                    frame.customPivot = true;
                    [frame.pivotX, frame.pivotY] = asset.pivots[name];
                }
            }
        }
        this.createAnimations();
        this.drawMap();
        this.drawMissionObjects();
        const camera = this.cameras.main;
        camera.setBounds(0, 0, this.map.width, this.map.height).setZoom(1.15).setRoundPixels(true);
        enableMapCameraControls(this, this.map);
        enableDebugTeleport(this, {
            worldToTile: this.debugWorldToTile,
            isWalkable: this.debugIsWalkable,
            teleport: (column, row) => this.teleportForTesting(column, row),
            onTeleport: this.onDebugTeleport,
        });
        this.resetChallenge(1).then(() => this.onReady());
    }

    createAnimations() {
        for (const [name, animation] of Object.entries(firefighterAnimations)) {
            const repeats = name.startsWith('walk') || name.startsWith('idle');
            this.anims.create({
                key: `level2-player-${name}`,
                frames: animation.frames.map((frame) => ({ key: animation.texture, frame })),
                frameRate: name.startsWith('walk') ? 9 : name.startsWith('idle') ? 6 : 12,
                repeat: repeats ? -1 : 0,
            });
        }
        for (const key of ['fireC1', 'fireC2', 'fireC3', 'fireEval']) {
            this.anims.create({
                key: `${key}-burn`,
                frames: ['fire1', 'fire2', 'fire3', 'fire4'].map((frame) => ({ key, frame })),
                frameRate: 7, repeat: -1,
            });
        }
        this.anims.create({
            key: 'level2-marker',
            frames: ['pulse1', 'pulse2', 'pulse3', 'pulse4', 'pulse5', 'pulse6']
                .map((frame) => ({ key: 'actionMarker', frame })),
            frameRate: 8, repeat: -1,
        });
        this.anims.create({
            key: 'level2-pump-marker',
            frames: ['pulse1', 'pulse2', 'pulse3', 'pulse4', 'pulse5', 'pulse6']
                .map((frame) => ({ key: 'waterPumpAction', frame })),
            frameRate: 8, repeat: -1,
        });
        this.anims.create({
            key: 'level2-pump-flow',
            frames: ['idle', 'start', 'stream', 'flow', 'slow', 'drop']
                .map((frame) => ({ key: 'waterPump', frame })),
            frameRate: 10, repeat: 0,
        });
    }

    drawMap() {
        addLevel2MapShadow(this, this.map.width, this.map.height);
        this.waterLayer = this.add.tileSprite(0, 0, 1600, 1200, 'waterTerrain', 'water')
            .setOrigin(0).setTileScale(0.45).setAlpha(waterLayerAlpha).setDepth(1);
        this.add.image(0, 0, 'level2Map').setOrigin(0).setDepth(2);
        const gridStyle = getMapGridStyle(this.sys.settings.key);
        const grid = this.add.graphics().setDepth(3)
            .lineStyle(gridStyle.width, gridStyle.color, gridStyle.alpha);
        for (let x = 0; x <= 1600; x += 40) grid.lineBetween(x, 0, x, 1200);
        for (let y = 0; y <= 1200; y += 40) grid.lineBetween(0, y, 1600, y);
    }

    drawMissionObjects() {
        this.drawPumpStation();
        this.drawEvaluationPump();
        this.fires = {};
        this.fireLabels = {};
        this.fireMarkers = {};
        for (const [number, fire] of Object.entries(this.map.fires)) {
            const texture = this.definitions[number].texture;
            this.fires[number] = this.add.sprite(fire.x, fire.y, texture, 'fire1')
                .setOrigin(0.5, 1).setDisplaySize(fire.size, fire.size).setDepth(5)
                .setFlipX(Boolean(fire.flipX))
                .play(`${texture}-burn`);
            const label = fire.label ?? {
                x: fire.x,
                y: fire.y - fire.size - 4,
                placement: 'above',
            };
            this.fireLabels[number] = registerMissionLabel(
                this,
                addFireLabel(
                    this,
                    label.x,
                    label.y,
                    '',
                    label.placement,
                ),
                fire.action,
            );

            const marker = level2TileToWorld(fire.action.column, fire.action.row);
            this.fireMarkers[number] = this.add.sprite(marker.x, marker.y, getMarkerTexture('fire'), 'pulse1')
                .setDisplaySize(24, 24).setDepth(7).play('level2-marker');
        }
        if (this.mapForegroundImage) {
            this.mapForeground = addLevel2MapForeground(this, this.map.width, this.map.height);
        }
        const finishTile = getLevel2FinishVisual(this.map).tile;
        const finish = level2TileToWorld(finishTile.column, finishTile.row);
        this.playerShadow = this.add.ellipse(0, 0, 24, 6, 0x172b1b, 0.24).setDepth(8);
        this.player = this.add.sprite(0, 0, 'firefighterIdle', 'idle-east-1')
            .setOrigin(0.5, 0.9).setScale(playerScale).setDepth(9);
        this.finishTile = addFinishTile(this, finish.x, finish.y).setAlpha(0.7);
    }

    drawPumpStation() {
        const { x, y, action, direction } = this.map.pump;
        this.pump = this.add.sprite(x, y, 'waterPump', 'idle')
            .setOrigin(0.5, 0.9).setDisplaySize(52, 52)
            .setFlipX(direction === 'right').setDepth(7);
        this.pumpLabel = registerMissionLabel(this, addPumpLabel(this, x, y), action);
        const marker = level2TileToWorld(action.column, action.row);
        const markerSize = getChallengeMarkerStyle(1, 1, 'pump').size;
        this.pumpMarker = this.add.sprite(marker.x, marker.y, getMarkerTexture('pump'), 'pulse1')
            .setDisplaySize(markerSize, markerSize).setDepth(7).play('level2-pump-marker');
    }

    drawEvaluationPump() {
        const { x, y, action } = this.map.evaluationPump;
        this.evaluationPump = this.add.sprite(x, y, 'waterPump', 'idle')
            .setOrigin(0.5, 0.9).setDisplaySize(52, 52).setDepth(7);
        this.evaluationPumpLabel = registerMissionLabel(this, addPumpLabel(this, x, y), action);
        const marker = level2TileToWorld(action.column, action.row);
        const markerSize = getChallengeMarkerStyle(4, 1, 'pump').size;
        this.evaluationPumpMarker = this.add.sprite(marker.x, marker.y, getMarkerTexture('pump'), 'pulse1')
            .setDisplaySize(markerSize, markerSize).setDepth(7).play('level2-pump-marker');
    }

    update() {
        const zoom = this.cameras.main.zoom;
        this.pumpLabel?.setZoom(zoom);
        this.evaluationPumpLabel?.setZoom(zoom);
        for (const label of Object.values(this.fireLabels ?? {})) label.setZoom(zoom);
        if (this.waterLayer) {
            this.waterLayer.tilePositionY += 0.08;
            this.waterLayer.tilePositionX += 0.02;
        }
    }

    setChallenge(challengeNumber) {
        this.challengeNumber = challengeNumber;
        this.requiredWater = this.definitions[challengeNumber].requiredWater;
        this.sprays = 0;
        showChallengeMarker(this.pumpMarker, null, 1, challengeNumber, 'pump');
        showChallengeMarker(this.evaluationPumpMarker, null, 3, challengeNumber, 'pump');
        this.updateFires();
        this.publishState();
    }

    updateFires() {
        for (const [number, sprite] of Object.entries(this.fires)) {
            const presentation = getFirePresentation(number, this.challengeNumber, this.sprays);
            if (presentation.completed) sprite.stop().setFrame('extinguished');
            else sprite.play(`${this.definitions[number].texture}-burn`, true);

            const label = this.fireLabels[number].setText(presentation.label);
            const marker = this.fireMarkers[number];
            if (presentation.completed) {
                label.setTheme('completed');
            } else {
                const isActive = Number(number) === this.challengeNumber;
                label.setTheme(isActive ? 'fire' : 'fireInactive');
            }
            showChallengeMarker(marker, null, Number(number), this.challengeNumber);
            if (presentation.completed) marker.setVisible(false);
        }
        const finishedFire = this.challengeNumber === 4 && this.sprays === this.requiredWater;
        this.finishTile.setAlpha(finishedFire ? 1 : this.challengeNumber === 4 ? 0.9 : 0.7);
    }

    isAt(target) {
        return this.playerColumn === target.column && this.playerRow === target.row;
    }

    getActivePumpStation() {
        return this.challengeNumber >= 3
            ? { map: this.map.evaluationPump, sprite: this.evaluationPump }
            : { map: this.map.pump, sprite: this.pump };
    }

    publishState() {
        this.onStateChange({
            water: this.water,
            atPump: this.isAt(this.getActivePumpStation().map.action),
            sprays: this.sprays,
            requiredWater: this.requiredWater,
            atFire: this.isAt(this.map.fires[this.challengeNumber].action),
            fireOut: this.sprays === this.requiredWater,
            atFinish: this.isAt(this.map.finish),
            fireNearby: isPlayerNearBurningFire({
                column: this.playerColumn,
                row: this.playerRow,
                challengeNumber: this.challengeNumber,
                sprays: this.sprays,
            }),
        });
    }

    markChallengeComplete() {
        this.fireMarkers[this.challengeNumber]?.setVisible(false);
    }

    async runCommands(commands, onCommandComplete = () => {}) {
        this.cameras.main.panEffect.reset();
        const requested = commands.filter((command) => command.type === 'spray').length;
        const remaining = this.requiredWater - this.sprays;
        if (requested > remaining) {
            return { status: 'error', missionSuccess: false, message: this.challengeNumber === 4
                ? 'Jumlah semprotan melebihi kebutuhan api evaluasi.'
                : `Api ini membutuhkan ${remaining} semprotan lagi. Sesuaikan jumlah semprotan sebelum Run.` };
        }
        this.cameras.main.startFollow(this.player, true, 0.09, 0.09);
        for (const command of commands) {
            if (command.type === 'move') {
                if (!await this.move(command.direction)) {
                    return { status: 'error', collision: true, missionSuccess: false, message: 'Petak di depan bukan jalan. Periksa urutan gerakanmu.' };
                }
                onCommandComplete(command);
                if (this.isAt(this.map.finish)) {
                    const missionSuccess = this.challengeNumber === 4 && this.sprays === this.requiredWater;
                    return { status: 'finish', reachedFinish: true, missionSuccess,
                        message: missionSuccess ? 'FINISH tercapai. Evaluasi selesai.'
                            : 'FINISH tercapai, tetapi tiga challenge dan evaluasi belum selesai.' };
                }
                continue;
            } else if (command.type === 'setWater') {
                const pump = this.getActivePumpStation();
                if (!this.isAt(pump.map.action)) {
                    return { status: 'error', missionSuccess: false, message: 'Berdirilah tepat di petak bertanda biru di samping pompa.' };
                }
                await this.fillWater(command.amount, pump.sprite);
            } else if (command.type === 'spray') {
                if (!this.isAt(this.map.fires[this.challengeNumber].action)) {
                    return { status: 'error', missionSuccess: false, message: 'Berdirilah di penanda merah dekat api sebelum menjalankan semprot().' };
                }
                if (!canBeginLevel2Spraying(
                    this.challengeNumber,
                    this.sprays,
                    this.water,
                    this.definitions,
                )) {
                    return {
                        status: 'error',
                        missionSuccess: false,
                        message: 'Challenge 1 harus dimulai dengan 6 unit air. Kembali ke pompa dan isi tangki sebelum menyemprot.',
                    };
                }
                if (this.water === 0) {
                    return { status: 'error', missionSuccess: false, message: 'Tangki kosong. Ambil air di pompa sebelum menyemprot.' };
                }
                await this.spray();
            }
            onCommandComplete(command);
        }
        const fireOut = this.sprays === this.requiredWater;
        const missionSuccess = fireOut && (this.challengeNumber < 4 || this.isAt(this.map.finish));
        return {
            status: missionSuccess ? 'success' : 'progress',
            missionSuccess,
            message: missionSuccess ? 'Berhasil! Api sudah padam dan target challenge terpenuhi.'
                : fireOut ? 'Semua api padam. Ikuti jalan ke petak FINISH untuk menyelesaikan Level 2.'
                    : this.challengeNumber === 4 ? 'Api evaluasi belum padam.'
                    : `Api belum padam. Dilakukan: ${this.sprays}; dibutuhkan: ${this.requiredWater}. Datangi penanda lalu jalankan semprot().`,
        };
    }

    async fillWater(amount, pump = this.pump) {
        const cycleCount = getPumpAnimationCycleCount(amount, this.water);
        if (cycleCount > 0) this.onAudio('pump');
        for (let cycle = 0; cycle < cycleCount; cycle += 1) {
            await new Promise((resolve) => {
                pump.once(Phaser.Animations.Events.ANIMATION_COMPLETE, resolve);
                pump.play('level2-pump-flow');
            });
            pump.stop().setFrame('idle');
            this.water += 1;
            this.publishState();
        }
        this.water = amount;
        if (cycleCount > 0) this.onAudio('water');
        this.publishState();
    }

    async spray() {
        const fire = this.map.fires[this.challengeNumber];
        const stream = this.add.graphics().setDepth(8);
        stream.lineStyle(5, 0x86deff, 0.85);
        stream.lineBetween(this.player.x, this.player.y - 22, fire.x, fire.y - fire.size * 0.4);
        this.onAudio('spray');
        await this.playPlayerAnimation(`spray-${fire.direction}`);
        stream.destroy();
        this.water -= 1;
        this.sprays += 1;
        if (this.sprays === this.requiredWater) this.onAudio('fireOut');
        this.updateFires();
        this.publishState();
        this.setPlayerIdle(fire.direction);
    }

    async move(direction) {
        const [dx, dy] = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[direction];
        const column = this.playerColumn + dx;
        const row = this.playerRow + dy;
        this.direction = direction;
        if (!this.isWalkable(column, row)) {
            this.onAudio('blocked');
            this.setPlayerIdle(direction);
            return false;
        }
        const target = level2TileToWorld(column, row);
        this.onAudio('step');
        this.player.play(`level2-player-walk-${direction}`, true).setOrigin(0.5, 0.9).setScale(playerScale);
        await new Promise((resolve) => this.tweens.add({
            targets: this.player, x: target.x, y: target.y, duration: 230, ease: 'Linear',
            onUpdate: () => this.syncPlayerShadow(), onComplete: resolve,
        }));
        this.playerColumn = column;
        this.playerRow = row;
        this.setPlayerIdle(direction);
        this.publishState();
        return true;
    }

    syncPlayerShadow() {
        this.playerShadow.setPosition(this.player.x, this.player.y + 4);
    }

    setPlayerIdle(direction) {
        this.direction = direction;
        this.player.play(`level2-player-idle-${direction}`, true).setOrigin(0.5, 0.9).setScale(playerScale);
        this.syncPlayerShadow();
    }

    teleportForTesting(column, row) {
        this.tweens.killTweensOf(this.player);
        const position = level2TileToWorld(column, row);
        this.playerColumn = column;
        this.playerRow = row;
        this.player.setPosition(position.x, position.y);
        this.setPlayerIdle(this.direction ?? 'east');
        this.publishState();
        this.cameras.main.startFollow(this.player, true, 0.09, 0.09).centerOn(position.x, position.y);
    }

    playPlayerAnimation(name) {
        return new Promise((resolve) => {
            this.player.once(Phaser.Animations.Events.ANIMATION_COMPLETE, resolve);
            this.player.play(`level2-player-${name}`, true).setOrigin(0.5, 0.9);
            // Frame semprot 145–185 px; idle/jalan 260 px. Samakan tinggi tampilannya.
            const scale = name.startsWith('spray-')
                ? playerScale * 260 / this.player.frame.height : playerScale;
            this.player.setScale(scale);
        });
    }

    async resetChallenge(challengeNumber = this.challengeNumber, animateReset = false) {
        if (animateReset) await this.playPlayerAnimation('reset');
        let checkpoint = this.map.start;
        if (challengeNumber === 4) checkpoint = this.map.evaluationStart;
        else if (challengeNumber > 1) checkpoint = this.map.fires[challengeNumber - 1].action;
        this.playerColumn = checkpoint.column;
        this.playerRow = checkpoint.row;
        this.water = { 1: 0, 2: 4, 3: 0, 4: 0 }[challengeNumber] ?? 0;
        this.pump.stop().setFrame('idle');
        this.evaluationPump.stop().setFrame('idle');
        const position = level2TileToWorld(checkpoint.column, checkpoint.row);
        this.player.setPosition(position.x, position.y);
        this.syncPlayerShadow();
        this.setChallenge(challengeNumber);
        this.cameras.main.startFollow(this.player, true, 0.09, 0.09).centerOn(position.x, position.y);
        await this.playPlayerAnimation('spawn');
        this.setPlayerIdle(checkpoint.direction ?? 'east');
    }
}
