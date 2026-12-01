import Phaser from 'phaser';
import { enableDebugTeleport } from '../world/DebugTeleport.js';
import { firefighterAnimations } from '../levels/level1/Level1Assets.js';
import GameSceneBase, {
    MARKER_FRAME_NAMES,
    PUMP_DISPLAY_SIZE,
    PUMP_FRAME_NAMES,
    WATER_LAYER_ALPHA,
} from './GameSceneBase.js';
import {
    addLevel2MapForeground,
    addLevel2MapShadow,
    getLevel2MapForegroundImage,
    level2Assets,
    level2MapImage,
    level2MapShadowImage,
} from '../levels/level2/Level2Assets.js';
import {
    getMapGridStyle,
    getLevel2FinishVisual,
    isLevel2Walkable,
    level2Map,
    level2TileToWorld,
    level2WorldToTile,
} from '../levels/level2/Level2Map.js';
import { addFinishTile, getChallengeMarkerStyle, getMarkerTexture, showChallengeMarker } from '../world/MapMarkers.js';
import { addFireLabel, addPumpLabel, registerMissionLabel } from '../world/PumpLabel.js';
import challenges, {
    canBeginLevel2Spraying,
    getFirePresentation,
    getLevel2WaterTarget,
    getPumpAnimationCycleCount,
    isPlayerNearBurningFire,
    needsLevel2Water,
} from '../levels/level2/Level2Challenges.js';
import { skipLevel2Mission } from '../core/GameDebug.js';
import {
    getWaterSprayNozzlePosition,
    playWaterSprayEffect,
} from '../world/WaterSprayEffect.js';
import { createMovingClouds } from '../world/MovingClouds.js';

export default class Level2Scene extends GameSceneBase {
    constructor({
        assetBaseUrl,
        onReady,
        onLoadError,
        onStateChange = () => {},
        onAudio = () => {},
        onDebugTeleport = () => {},
        debugTeleportEnabled = false,
    }, settings = {}) {
        const sceneKey = settings.sceneKey ?? 'Level2Scene';
        const map = settings.map ?? level2Map;
        const walkable = settings.isWalkable ?? isLevel2Walkable;
        const tileConverter = settings.tileToWorld ?? level2TileToWorld;
        super(sceneKey, {
            map,
            isWalkable: walkable,
            tileToWorld: tileConverter,
            playerAnimationPrefix: 'level2-player',
            defaultDirection: 'east',
        }, {
            assetBaseUrl,
            onReady,
            onLoadError,
            onStateChange,
            onAudio,
            onDebugTeleport,
            debugTeleportEnabled,
        });
        // Level 3 memakai kembali rendering, gerakan, pompa, dan animasi Level 2.
        this.definitions = settings.challenges ?? challenges;
        this.assets = settings.assets ?? level2Assets;
        this.mapImage = settings.mapImage ?? level2MapImage;
        this.mapShadowImage = settings.mapShadowImage ?? level2MapShadowImage;
        this.mapForegroundImage = settings.mapForegroundImage === undefined
            ? getLevel2MapForegroundImage(settings.sceneKey ?? 'Level2Scene')
            : settings.mapForegroundImage;
        this.debugWorldToTile = settings.worldToTile ?? level2WorldToTile;
        this.debugIsWalkable = settings.debugIsWalkable ?? this.isWalkable;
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
        this.loadAssetImages(this.assets);
        this.load.image('level2Map', `${this.assetBaseUrl}/${this.mapImage}`);
        this.load.image('level2Shadow', `${this.assetBaseUrl}/${this.mapShadowImage}`);
        if (this.mapForegroundImage) {
            this.load.image('level2Foreground', `${this.assetBaseUrl}/${this.mapForegroundImage}`);
        }
    }

    create() {
        if (this.loadFailed) return;
        this.registerAssetFrames(this.assets);
        this.createAnimations();
        this.drawMap();
        this.drawMissionObjects();
        this.atmosphere = createMovingClouds(this, this.map);
        this.configureCamera();
        if (this.debugTeleportEnabled) enableDebugTeleport(this, {
            worldToTile: this.debugWorldToTile,
            isWalkable: this.debugIsWalkable,
            teleport: (column, row) => this.teleportForTesting(column, row),
            onTeleport: this.onDebugTeleport,
        });
        this.resetChallenge(1).then(() => this.onReady());
    }

    createAnimations() {
        this.createPlayerAnimations(firefighterAnimations);
        for (const key of ['fireC1', 'fireC2', 'fireC3', 'fireEval']) {
            this.createTextureAnimation(`${key}-burn`, key, ['fire1', 'fire2', 'fire3', 'fire4'], 7);
        }
        this.createTextureAnimation('level2-marker', 'actionMarker', MARKER_FRAME_NAMES, 8);
        this.createTextureAnimation('level2-pump-marker', 'waterPumpAction', MARKER_FRAME_NAMES, 8);
        this.createTextureAnimation('level2-pump-flow', 'waterPump', PUMP_FRAME_NAMES, 10, 0);
    }

    drawMap() {
        addLevel2MapShadow(this, this.map.width, this.map.height);
        this.waterLayer = this.add.tileSprite(0, 0, this.map.width, this.map.height, 'waterTerrain', 'water')
            .setOrigin(0).setTileScale(0.45).setAlpha(WATER_LAYER_ALPHA).setDepth(1);
        this.add.image(0, 0, 'level2Map').setOrigin(0).setDepth(2);
        const gridStyle = getMapGridStyle(this.sys.settings.key);
        const grid = this.add.graphics().setDepth(3)
            .lineStyle(gridStyle.width, gridStyle.color, gridStyle.alpha);
        for (let x = 0; x <= this.map.width; x += this.map.tileSize) {
            grid.lineBetween(x, 0, x, this.map.height);
        }
        for (let y = 0; y <= this.map.height; y += this.map.tileSize) {
            grid.lineBetween(0, y, this.map.width, y);
        }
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
        this.createPlayerObjects({ x: 0, y: 0 }, 'east');
        this.finishTile = addFinishTile(this, finish.x, finish.y).setAlpha(0.7);
    }

    drawPumpStation() {
        const { x, y, action, direction } = this.map.pump;
        this.pump = this.add.sprite(x, y, 'waterPump', 'idle')
            .setOrigin(0.5, 0.9).setDisplaySize(PUMP_DISPLAY_SIZE, PUMP_DISPLAY_SIZE)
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
            .setOrigin(0.5, 0.9).setDisplaySize(PUMP_DISPLAY_SIZE, PUMP_DISPLAY_SIZE).setDepth(7);
        this.evaluationPumpLabel = registerMissionLabel(this, addPumpLabel(this, x, y), action);
        const marker = level2TileToWorld(action.column, action.row);
        const markerSize = getChallengeMarkerStyle(4, 1, 'pump').size;
        this.evaluationPumpMarker = this.add.sprite(marker.x, marker.y, getMarkerTexture('pump'), 'pulse1')
            .setDisplaySize(markerSize, markerSize).setDepth(7).play('level2-pump-marker');
    }

    update(time, delta) {
        this.atmosphere?.update(delta);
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
        this.updateFires();
        this.publishState();
    }

    updateFires() {
        const needsWater = needsLevel2Water(
            this.challengeNumber,
            this.water,
            this.sprays,
            this.definitions,
        );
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
            // Api baru menjadi tujuan setelah persediaan air untuk challenge aktif siap.
            if (Number(number) === this.challengeNumber && needsWater) marker.setVisible(false);
            if (presentation.completed) marker.setVisible(false);
        }

        const activePumpMarker = this.challengeNumber >= 3
            ? this.evaluationPumpMarker : this.pumpMarker;
        this.pumpMarker.setVisible(false);
        this.evaluationPumpMarker.setVisible(false);
        if (needsWater) activePumpMarker.setVisible(true).setAlpha(1);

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
            return {
                status: 'error',
                missionSuccess: false,
                message: 'Semprotan melebihi sisa api. Kurangi jumlah semprotan lalu jalankan kembali.',
            };
        }
        this.followPlayer();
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
                const target = getLevel2WaterTarget(this.challengeNumber, this.definitions);
                if (command.amount !== target) {
                    return {
                        status: 'error',
                        missionSuccess: false,
                        message: `Kamu mengisi isi_air = ${command.amount}, tetapi misi membutuhkan tepat ${target} unit air. Ganti menjadi isi_air = ${target}, lalu jalankan kembali.`,
                    };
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
        const remainingAfterSprays = this.requiredWater - this.sprays;
        const missionSuccess = fireOut && (this.challengeNumber < 4 || this.isAt(this.map.finish));
        return {
            status: missionSuccess ? 'success' : 'progress',
            missionSuccess,
            message: missionSuccess ? 'Berhasil! Titik api telah padam dan jalur operasi kembali aman.'
                : fireOut ? 'Semua api padam. Ikuti jalan ke petak FINISH untuk menyelesaikan Level 2.'
                    : this.getRemainingSprayInstruction(remainingAfterSprays),
        };
    }

    getRemainingSprayInstruction(remaining) {
        if (this.challengeNumber === 1) {
            return `Api belum padam. Sisa ${remaining} semprotan. Tetap di penanda api dan jalankan semprot() lagi.`;
        }
        if (this.challengeNumber === 2) {
            return `Api belum padam. Sisa ${remaining} semprotan. Tetap di penanda api dan ulangi for dengan range(${remaining}).`;
        }
        if (this.challengeNumber === 3) {
            return `Api belum padam. Sisa ${remaining} semprotan. Tetap di penanda api, simpan ${remaining} pada jumlah_semprot, lalu ulangi for dengan range(jumlah_semprot).`;
        }
        return `Api evaluasi belum padam. Sisa ${remaining} semprotan. Sesuaikan jumlah_semprot, lalu jalankan loop pemadaman lagi.`;
    }

    async fillWater(amount, pump = this.pump) {
        const cycleCount = getPumpAnimationCycleCount(amount, this.water);
        for (let cycle = 0; cycle < cycleCount; cycle += 1) {
            this.onAudio('pump');
            await new Promise((resolve) => {
                pump.once(Phaser.Animations.Events.ANIMATION_COMPLETE, resolve);
                pump.play('level2-pump-flow');
            });
            pump.stop().setFrame('idle');
            this.water += 1;
            this.onAudio('water');
            this.publishState();
        }
        this.water = amount;
        this.updateFires();
        this.publishState();
    }

    async spray() {
        const fire = this.map.fires[this.challengeNumber];
        const start = getWaterSprayNozzlePosition(this.player, fire.direction);
        const end = { x: fire.x, y: fire.y - fire.size * 0.4 };
        this.setPlayerIdle(fire.direction);
        this.onAudio('spray');
        await Promise.all([
            this.playPlayerAnimation(`spray-${fire.direction}`),
            playWaterSprayEffect(this, start, end, { direction: fire.direction }),
        ]);
        this.water -= 1;
        this.sprays += 1;
        if (this.sprays === this.requiredWater) this.onAudio('fireOut');
        this.updateFires();
        this.publishState();
        this.setPlayerIdle(fire.direction);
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
        const position = this.positionPlayer(checkpoint.column, checkpoint.row);
        this.setChallenge(challengeNumber);
        this.followPlayer(position);
        await this.playPlayerAnimation('spawn');
        this.setPlayerIdle(checkpoint.direction ?? 'east');
    }

    debugSnapshot() {
        return structuredClone({
            challenge: this.challengeNumber,
            column: this.playerColumn,
            row: this.playerRow,
            direction: this.direction,
            water: this.water,
            sprays: this.sprays,
        });
    }

    debugSkipMission() {
        const result = skipLevel2Mission(this, this.definitions, this.map);
        const position = this.positionPlayer(this.playerColumn, this.playerRow);
        this.updateFires();
        this.publishState();
        this.followPlayer(position);
        return result;
    }

    debugRestoreMission(snapshot) {
        this.setChallenge(snapshot.challenge);
        this.playerColumn = snapshot.column;
        this.playerRow = snapshot.row;
        this.direction = snapshot.direction;
        this.water = snapshot.water;
        this.sprays = snapshot.sprays;
        const position = this.positionPlayer(snapshot.column, snapshot.row);
        this.updateFires();
        this.publishState();
        this.setPlayerIdle(snapshot.direction);
        this.followPlayer(position);
    }
}
