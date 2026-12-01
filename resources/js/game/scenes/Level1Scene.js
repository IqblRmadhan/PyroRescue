import Phaser from 'phaser';
import { createLevel1Atmosphere } from '../levels/level1/Level1Atmosphere.js';
import { enableDebugTeleport } from '../world/DebugTeleport.js';
import { addFinishTile, getChallengeMarkerStyle, getMarkerTexture, showChallengeMarker } from '../world/MapMarkers.js';
import { addPostLabel, addPumpLabel, registerMissionLabel } from '../world/PumpLabel.js';
import GameSceneBase, {
    MARKER_FRAME_NAMES,
    PLAYER_SCALE,
    PUMP_DISPLAY_SIZE,
    PUMP_FRAME_NAMES,
    WATER_LAYER_ALPHA,
} from './GameSceneBase.js';
import {
    addLevel1MapShadow,
    firefighterAnimations,
    level1Assets,
    level1MapImage,
    level1MapShadowImage,
    npcAnimations,
} from '../levels/level1/Level1Assets.js';
import {
    getLevel1ActionTiles,
    getLevel1GridStyle,
    getTerrain,
    isOnTile,
    isWalkable,
    level1Map,
    tileToWorld,
    worldToTile,
} from '../levels/level1/Level1Map.js';
import { skipLevel1Mission } from '../core/GameDebug.js';

const npcPost1Scale = 0.37;
const npcPost2Scale = 0.4;
const pumpCyclePause = 100;

export default class Level1Scene extends GameSceneBase {
    constructor({
        assetBaseUrl,
        onReady,
        onLoadError,
        onStateChange = () => {},
        onAudio = () => {},
        onDebugTeleport = () => {},
        debugTeleportEnabled = false,
    }) {
        super('Level1Scene', {
            map: level1Map,
            isWalkable,
            tileToWorld,
            playerAnimationPrefix: 'player',
            defaultDirection: 'north',
        }, {
            assetBaseUrl,
            onReady,
            onLoadError,
            onStateChange,
            onAudio,
            onDebugTeleport,
            debugTeleportEnabled,
        });
        this.challengeNumber = 1;
        this.requiredWater = 3;
        this.postWater = 0;
        this.hasDeliveredWater = false;
    }

    preload() {
        this.load.on('loaderror', (file) => {
            if (file.key === 'levelMap') {
                return;
            }

            this.onLoadError();
        });

        this.loadAssetImages(level1Assets);

        this.load.image('levelMap', `${this.assetBaseUrl}/${level1MapImage}`);
        this.load.image('levelMapShadow', `${this.assetBaseUrl}/${level1MapShadowImage}`);
    }

    create() {
        if (Object.keys(level1Assets).some((key) => !this.textures.exists(key))) {
            return;
        }

        this.registerAssetFrames(level1Assets);

        this.createAnimations();
        this.drawTerrain();
        this.drawGrid();
        this.drawMissionObjects();
        this.atmosphere = createLevel1Atmosphere(this);
        this.configureCamera();
        if (this.debugTeleportEnabled) enableDebugTeleport(this, {
            worldToTile,
            isWalkable,
            teleport: (column, row) => this.teleportForTesting(column, row),
            onTeleport: this.onDebugTeleport,
        });
        this.resetChallenge(1).then(() => this.onReady());
    }

    update(time, delta) {
        this.atmosphere?.update(delta);
        this.pumpLabel?.setZoom(this.cameras.main.zoom);
        this.post1Sign?.setZoom(this.cameras.main.zoom);
        this.post2Sign?.setZoom(this.cameras.main.zoom);
        if (this.waterLayer) {
            this.waterLayer.tilePositionY += 0.08;
            this.waterLayer.tilePositionX += 0.02;
        }
    }

    drawTerrain() {
        addLevel1MapShadow(this, level1Map.width, level1Map.height);

        this.waterLayer = this.add.tileSprite(
            0,
            0,
            level1Map.width,
            level1Map.height,
            'waterTerrain',
            'water',
        ).setOrigin(0).setTileScale(0.45).setAlpha(WATER_LAYER_ALPHA).setDepth(1);

        if (this.textures.exists('levelMap')) {
            // Map baru sudah transparan pada sungai; air animasi terlihat di bawahnya.
            this.add.image(0, 0, 'levelMap').setOrigin(0).setDepth(2);
            return;
        }

        this.drawFallbackTerrain();
    }

    drawFallbackTerrain() {
        this.add.rectangle(0, 0, level1Map.width, level1Map.height, 0x6f9f55)
            .setOrigin(0).setDepth(2);

        const pathMaskShape = this.make.graphics({ add: false });
        pathMaskShape.fillStyle(0xffffff);
        this.drawTerrainCells(pathMaskShape, (terrain) => terrain === 'p');

        const pathLayer = this.add.tileSprite(
            0,
            0,
            level1Map.width,
            level1Map.height,
            'groundTerrain',
            'dirt',
        ).setOrigin(0).setTileScale(0.38).setDepth(3);
        pathLayer.setMask(pathMaskShape.createGeometryMask());
    }

    drawTerrainCells(graphics, matchesTerrain, overlap = 0) {
        for (let row = 0; row < level1Map.rows; row += 1) {
            for (let column = 0; column < level1Map.columns; column += 1) {
                if (!matchesTerrain(getTerrain(column, row))) {
                    continue;
                }

                graphics.fillRect(
                    column * level1Map.tileSize - overlap,
                    row * level1Map.tileSize - overlap,
                    level1Map.tileSize + overlap * 2,
                    level1Map.tileSize + overlap * 2,
                );
            }
        }
    }

    createAnimations() {
        this.createPlayerAnimations(firefighterAnimations);

        for (const [animation, definition] of Object.entries(npcAnimations)) {
            const key = `npc-${animation}`;

            if (!this.anims.exists(key)) {
                this.anims.create({
                    key,
                    frames: definition.frames.map((frame) => ({
                        key: definition.texture,
                        frame,
                    })),
                    frameRate: definition.frameRate,
                    repeat: definition.repeat,
                });
            }
        }

        this.createTextureAnimation('pump-flow', 'waterPump', PUMP_FRAME_NAMES, 10, 0);
        this.createTextureAnimation('action-marker-pulse', 'actionMarker', MARKER_FRAME_NAMES, 8);
        this.createTextureAnimation('water-pump-marker-pulse', 'waterPumpAction', MARKER_FRAME_NAMES, 8);
    }

    drawGrid() {
        const gridStyle = getLevel1GridStyle();
        const grid = this.add.graphics().setDepth(5);
        grid.lineStyle(gridStyle.width, gridStyle.color, gridStyle.alpha);

        for (let x = 0; x <= level1Map.width; x += level1Map.tileSize) {
            grid.lineBetween(x, 0, x, level1Map.height);
        }

        for (let y = 0; y <= level1Map.height; y += level1Map.tileSize) {
            grid.lineBetween(0, y, level1Map.width, y);
        }
    }

    drawMissionObjects() {
        const playerPosition = tileToWorld(level1Map.start.column, level1Map.start.row);
        const pumpPosition = tileToWorld(level1Map.pump.column, level1Map.pump.row);
        const post1NpcPosition = tileToWorld(level1Map.post1Npc.column, level1Map.post1Npc.row);
        const post2NpcPosition = tileToWorld(level1Map.post2Npc.column, level1Map.post2Npc.row);

        this.actionMarkers = {};
        const actionTiles = getLevel1ActionTiles(level1Map);
        for (const [number, tile] of Object.entries(actionTiles)) {
            const position = tileToWorld(tile.column, tile.row);
            const markerType = Number(number) === 1 ? 'pump' : 'post';
            const animation = markerType === 'pump'
                ? 'water-pump-marker-pulse'
                : 'action-marker-pulse';
            const markerSize = getChallengeMarkerStyle(Number(number), 1, markerType).size;
            this.actionMarkers[number] = this.add.sprite(
                position.x,
                position.y,
                getMarkerTexture(markerType),
                'pulse1',
            ).setDisplaySize(markerSize, markerSize).setDepth(7).play(animation);
        }
        this.pump = this.add.sprite(pumpPosition.x, pumpPosition.y, 'waterPump', 'idle')
            .setOrigin(0.5, 0.9)
            .setDisplaySize(PUMP_DISPLAY_SIZE, PUMP_DISPLAY_SIZE)
            .setFlipX(level1Map.pumpDirection !== 'left')
            .setDepth(7);
        this.pumpLabel = registerMissionLabel(
            this,
            addPumpLabel(this, pumpPosition.x, pumpPosition.y),
            level1Map.waterAction,
        );
        this.add.ellipse(post1NpcPosition.x, post1NpcPosition.y + 4, 28, 7, 0x172b1b, 0.22)
            .setDepth(8);
        this.npcPost1 = this.add.sprite(
            post1NpcPosition.x,
            post1NpcPosition.y,
            'npcPost1',
            'idle-1',
        ).setOrigin(0.5, 0.9).setScale(npcPost1Scale).setDepth(9)
            .play('npc-post1-idle');
        this.add.ellipse(
            post2NpcPosition.x,
            post2NpcPosition.y + level1Map.post2NpcOffsetY + 4,
            28,
            7,
            0x172b1b,
            0.22,
        )
            .setDepth(8);
        this.npcPost2 = this.add.sprite(
            post2NpcPosition.x,
            post2NpcPosition.y + level1Map.post2NpcOffsetY,
            'npcPost2',
            'idle-1',
        ).setOrigin(0.5, 0.9).setScale(npcPost2Scale).setDepth(9)
            .play('npc-post2-idle');
        this.createPlayerObjects(playerPosition, 'north', { shadowDepth: 9, playerDepth: 10 });

        this.post1Sign = registerMissionLabel(
            this,
            addPostLabel(
                this,
                level1Map.post1Sign.x,
                level1Map.post1Sign.y + 28,
                'POS 1',
            ),
            level1Map.post1Action,
        );
        this.post2Sign = registerMissionLabel(
            this,
            addPostLabel(
                this,
                level1Map.post2Sign.x,
                level1Map.post2Sign.y + 28,
                'POS 2',
            ),
            level1Map.post2Action,
        );
        const finishPosition = tileToWorld(level1Map.finish.column, level1Map.finish.row);
        this.finishTile = addFinishTile(this, finishPosition.x, finishPosition.y).setAlpha(0.85);
    }

    focusTutorialMarker(kind) {
        this.clearTutorialMarkerRing();
        const tile = kind === 'water' ? level1Map.waterAction
            : kind === 'finish' ? level1Map.finish : level1Map.post1Action;
        const position = tileToWorld(tile.column, tile.row);
        const color = kind === 'water' ? 0x5ac8ff : kind === 'finish' ? 0xffd36f : 0xff806b;
        this.tutorialMarkerRing = this.add.circle(position.x, position.y, 19)
            .setStrokeStyle(3, color).setDepth(12);
        this.tweens.add({
            targets: this.tutorialMarkerRing,
            scale: 1.35,
            alpha: 0.45,
            duration: 850,
            yoyo: true,
            repeat: -1,
        });

        const camera = this.cameras.main;
        camera.stopFollow();
        camera.pan(position.x, position.y,
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650,
            'Sine.easeInOut', true);
    }

    clearTutorialMarkerRing() {
        if (!this.tutorialMarkerRing) return;
        this.tweens.killTweensOf(this.tutorialMarkerRing);
        this.tutorialMarkerRing.destroy();
        this.tutorialMarkerRing = null;
    }

    restoreTutorialCamera() {
        this.clearTutorialMarkerRing();
        const camera = this.cameras.main;
        camera.panEffect.reset();
        this.followPlayer({ x: this.player.x, y: this.player.y });
    }

    setWater(amount, { suppressTargetAudio = false } = {}) {
        this.water = amount;
        this.publishState({ suppressTargetAudio });
    }

    setChallenge(challengeNumber) {
        this.challengeNumber = challengeNumber;
        this.requiredWater = challengeNumber === 1 ? 3 : 5;
        for (const [number, marker] of Object.entries(this.actionMarkers)) {
            const activeChallenge = this.hasDeliveredWater ? 4 : challengeNumber;
            const markerType = Number(number) === 1 ? 'pump' : 'action';
            showChallengeMarker(marker, null, Number(number), activeChallenge, markerType);
        }
        this.post1Sign.container.setAlpha(challengeNumber === 2 ? 1 : 0.78);
        this.post2Sign.container.setAlpha(challengeNumber === 3 ? 1 : 0.78);
        this.finishTile.setAlpha(this.hasDeliveredWater ? 1 : challengeNumber >= 3 ? 0.95 : 0.85);
        this.publishState();
    }

    markChallengeComplete() {
        if (this.challengeNumber > 1) this.actionMarkers[this.challengeNumber]?.setVisible(false);
    }

    async runCommands(commands, onCommandComplete = () => {}) {
        this.cameras.main.panEffect.reset();
        this.followPlayer();
        this.setPlayerIdle(this.direction);

        for (const command of commands) {
            if (command.type === 'move') {
                const moved = await this.move(command.direction);
                if (!moved) {
                    return { status: 'error', collision: true, missionSuccess: false, message: 'Petak di depan bukan jalan tanah. Periksa sequence gerakanmu.' };
                }
                onCommandComplete(command);
                if (isOnTile(this.playerColumn, this.playerRow, level1Map.finish)) {
                    const missionSuccess = this.challengeNumber >= 3 && this.hasDeliveredWater;
                    return { status: 'finish', reachedFinish: true, missionSuccess,
                        message: missionSuccess ? 'FINISH tercapai. Level 1 selesai.'
                            : 'FINISH tercapai, tetapi tiga challenge belum selesai.' };
                }
                continue;
            }

            if (command.type === 'setWater') {
                const result = this.challengeNumber === 1
                    ? await this.fillWater(command.amount)
                    : { success: false, message: 'Air sudah diisi di pompa. Lanjutkan perjalanan tanpa assignment ulang.' };
                if (!result.success) {
                    return { status: 'error', missionSuccess: false, message: result.message };
                }
                onCommandComplete(command);
                continue;
            }

            if (command.type === 'addWater') {
                const result = this.addWaterAtPost(command.amount);
                if (!result.success) return { status: 'error', missionSuccess: false, message: result.message };
                onCommandComplete(command);
                continue;
            }

            if (command.type === 'transferWater') {
                const result = await this.transferWaterToPost();
                if (!result.success) {
                    return { status: 'error', missionSuccess: false, message: result.message };
                }
                onCommandComplete(command);
                continue;
            }

            if (command.type === 'initializePostWater') {
                if (this.challengeNumber !== 3 || !isOnTile(this.playerColumn, this.playerRow, level1Map.post2Action)) {
                    return { status: 'error', missionSuccess: false, message: 'Berdirilah di penanda merah Pos 2 sebelum menginisialisasi air_pos.' };
                }
                this.postWater = 0;
                this.publishState();
                onCommandComplete(command);
                continue;
            }

            if (command.type === 'addPostWater') {
                const result = await this.transferWaterToPost(true);
                if (!result.success) return { status: 'error', missionSuccess: false, message: result.message };
                onCommandComplete(command);
                continue;
            }

            if (command.type === 'clearWater') {
                if (this.challengeNumber !== 3 || !this.postWater
                    || !isOnTile(this.playerColumn, this.playerRow, level1Map.post2Action)) {
                    return { status: 'error', missionSuccess: false, message: 'Serahkan air ke Pos 2 sebelum mengosongkan tangki.' };
                }
                this.setWater(0);
                this.hasDeliveredWater = true;
                this.finishTile.setAlpha(1);
                this.publishState();
                onCommandComplete(command);
            }
        }

        if (this.challengeNumber === 1 && this.water === this.requiredWater) {
            return {
                status: 'success',
                missionSuccess: true,
                message: `Berhasil! Variabel isi_air sekarang menyimpan nilai ${this.water}.`,
            };
        }

        if (this.challengeNumber === 2 && this.water === this.requiredWater
            && isOnTile(this.playerColumn, this.playerRow, level1Map.post1Action)) {
            return {
                status: 'success',
                missionSuccess: true,
                message: `Pertambahan berhasil! isi_air sekarang ${this.water} unit. Antar ke Pos 2.`,
            };
        }

        if (this.challengeNumber === 3 && this.hasDeliveredWater && this.postWater === this.requiredWater) {
            return {
                status: 'success',
                missionSuccess: true,
                message: `Pos 2 menerima ${this.postWater} unit air dan jalur bantuan kembali terbuka. Lanjutkan ke FINISH untuk menyelesaikan operasi Level 1.`,
            };
        }

        if (this.challengeNumber === 4 && isOnTile(this.playerColumn, this.playerRow, level1Map.finish)) {
            return { status: 'finish', reachedFinish: true, missionSuccess: this.hasDeliveredWater,
                message: 'FINISH tercapai. Level 1 selesai.' };
        }

        return {
            status: 'progress',
            missionSuccess: false,
            message: this.getIncompleteChallengeMessage(),
        };
    }

    getIncompleteChallengeMessage() {
        if (this.challengeNumber === 4) {
            return 'Ikuti jalan ke kanan hingga petak FINISH untuk menilai hasil misi.';
        }
        if (this.challengeNumber === 1) {
            return `Tangki berisi ${this.water} unit. Isi isi_air dengan tepat ${this.requiredWater} unit di pompa.`;
        }

        if (this.challengeNumber === 2) {
            if (isOnTile(this.playerColumn, this.playerRow, level1Map.post1Action)) {
                return `Kamu tiba di Pos 1 dengan ${this.water} unit. Tambah 2 dengan isi_air += 2.`;
            }

            return `Bawa ${this.water} unit air ke penanda Pos 1 untuk melapor.`;
        }

        return 'Pergi ke Pos 2. Mulai air_pos = 0, jalankan air_pos += isi_air, lalu kosongkan tangki dengan isi_air = 0.';
    }

    addWaterAtPost(amount) {
        if (this.challengeNumber !== 2 || !isOnTile(this.playerColumn, this.playerRow, level1Map.post1Action)) {
            return { success: false, message: 'Berdirilah di penanda Pos 1 untuk menambah persediaan.' };
        }
        if (this.water !== 3 || amount !== 2 || this.water + amount > 5) {
            return { success: false, message: 'Pos 1 menerima tangki berisi 3 unit, lalu menambah 2 unit menjadi 5.' };
        }
        this.setWater(this.water + amount);
        this.onAudio('water');
        return { success: true };
    }

    async fillWater(amount) {
        if (!Number.isSafeInteger(amount) || amount < 0 || amount > 5) {
            return { success: false, message: 'Isi air melebihi kapasitas tangki 5 unit. Kurangi nilai isi_air lalu jalankan kembali.' };
        }
        if (!isOnTile(this.playerColumn, this.playerRow, level1Map.waterAction)) {
            return {
                success: false,
                message: 'Untuk mengisi isi_air, berdirilah tepat di penanda biru dekat pompa.',
            };
        }
        if (amount !== this.requiredWater) {
            return {
                success: false,
                message: `Kamu mengisi isi_air = ${amount}, tetapi misi membutuhkan tepat ${this.requiredWater} unit air. Ganti menjadi isi_air = ${this.requiredWater}, lalu jalankan kembali.`,
            };
        }

        const previousDirection = this.direction;
        const pumpDirection = this.getDirectionTo(level1Map.pump);
        this.setPlayerIdle(pumpDirection);
        const previousWater = this.water;
        for (let cycle = previousWater + 1; cycle <= amount; cycle += 1) {
            this.onAudio('pump');
            await this.playPumpCycle();
            const isLastCycle = cycle === amount;
            this.setWater(cycle, { suppressTargetAudio: isLastCycle });
            this.onAudio('water');

            if (cycle < amount) {
                await this.wait(pumpCyclePause);
            }
        }
        if (amount <= previousWater) this.setWater(amount, { suppressTargetAudio: true });
        this.setPlayerIdle(previousDirection);

        return { success: true };
    }

    async transferWaterToPost(addToExisting = false) {
        if (!isOnTile(this.playerColumn, this.playerRow, level1Map.post2Action)) {
            return {
                success: false,
                message: 'Pergi ke penanda merah di Pos 2 sebelum memberikan air.',
            };
        }

        if (this.water !== this.requiredWater) {
            return {
                success: false,
                message: `Pos 2 membutuhkan ${this.requiredWater} unit dari isi_air.`,
            };
        }

        if (addToExisting && this.postWater + this.water > this.requiredWater) {
            return { success: false, message: 'air_pos sudah penuh. Jangan tambahkan air yang sama dua kali.' };
        }

        const previousDirection = this.direction;
        this.setPlayerIdle(this.getDirectionTo(level1Map.post2Npc));
        await this.playNpcAction(
            this.npcPost2,
            'npc-post2-receive-water',
            'npc-post2-idle',
        );
        this.postWater = addToExisting ? this.postWater + this.water : this.water;
        this.onAudio('water');
        this.publishState();
        this.setPlayerIdle(previousDirection);

        return { success: true };
    }

    publishState(extraState = {}) {
        this.onStateChange({
            water: this.water ?? 0,
            postWater: this.postWater ?? 0,
            hasDeliveredWater: this.hasDeliveredWater,
            requiredWater: this.requiredWater,
            challengeNumber: this.challengeNumber,
            atPump: isOnTile(this.playerColumn, this.playerRow, level1Map.waterAction),
            atPost1: isOnTile(this.playerColumn, this.playerRow, level1Map.post1Action),
            atPost2: isOnTile(this.playerColumn, this.playerRow, level1Map.post2Action),
            atFinish: isOnTile(this.playerColumn, this.playerRow, level1Map.finish),
            ...extraState,
        });
    }

    playPumpCycle() {
        return new Promise((resolve) => {
            this.pump.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
                this.pump.stop().setFrame('idle');
                resolve();
            });
            this.pump.play('pump-flow', true);
        });
    }

    playNpcAction(npc, actionAnimation, idleAnimation = '') {
        return new Promise((resolve) => {
            npc.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
                if (idleAnimation) {
                    npc.play(idleAnimation, true);
                } else {
                    npc.stop().setFrame('idle-1');
                }

                resolve();
            });
            npc.play(actionAnimation, true);
        });
    }

    async resetChallenge(challengeNumber = this.challengeNumber, animateReset = false) {
        this.tweens.killTweensOf(this.player);

        if (animateReset) {
            await this.playPlayerAnimation('reset');
        }

        const checkpoints = {
            1: { ...level1Map.start, water: 0 },
            2: { ...level1Map.waterAction, direction: 'north', water: 3 },
            3: { ...level1Map.post1Action, direction: 'east', water: 5 },
            4: { ...level1Map.post2Action, direction: 'east', water: 0, postWater: 5 },
        };
        const checkpoint = checkpoints[challengeNumber] ?? checkpoints[1];
        const checkpointPosition = this.positionPlayer(checkpoint.column, checkpoint.row);
        this.direction = checkpoint.direction;
        this.player.stop().setTexture('firefighterIdle', `idle-${this.direction}-1`).setScale(PLAYER_SCALE);
        this.syncPlayerShadow();
        this.water = checkpoint.water;
        this.postWater = checkpoint.postWater ?? 0;
        this.hasDeliveredWater = challengeNumber === 4;
        this.setChallenge(challengeNumber);
        this.pump.stop().setFrame('idle');
        this.npcPost1.play('npc-post1-idle', true);
        this.npcPost2.play('npc-post2-idle', true);
        this.followPlayer(checkpointPosition);
        await this.playPlayerAnimation('spawn');
        this.setPlayerIdle(this.direction);
    }

    debugSnapshot() {
        return structuredClone({
            challenge: this.challengeNumber,
            column: this.playerColumn,
            row: this.playerRow,
            direction: this.direction,
            water: this.water,
            postWater: this.postWater,
            hasDeliveredWater: this.hasDeliveredWater,
        });
    }

    debugSkipMission() {
        const result = skipLevel1Mission(this);
        const position = this.positionPlayer(this.playerColumn, this.playerRow);
        this.setPlayerIdle(this.direction);
        this.setChallenge(this.challengeNumber);
        this.followPlayer(position);
        return result;
    }

    debugRestoreMission(snapshot) {
        this.challengeNumber = snapshot.challenge;
        this.playerColumn = snapshot.column;
        this.playerRow = snapshot.row;
        this.direction = snapshot.direction;
        this.water = snapshot.water;
        this.postWater = snapshot.postWater;
        this.hasDeliveredWater = snapshot.hasDeliveredWater;
        const position = this.positionPlayer(snapshot.column, snapshot.row);
        this.setChallenge(snapshot.challenge);
        this.setPlayerIdle(snapshot.direction);
        this.followPlayer(position);
    }
}
