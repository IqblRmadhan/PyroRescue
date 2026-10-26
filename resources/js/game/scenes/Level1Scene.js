import Phaser from 'phaser';
import { createLevel1Atmosphere } from '../Level1Atmosphere.js';
import { enableDebugTeleport } from '../DebugTeleport.js';
import { enableMapCameraControls } from '../MapCameraControls.js';
import { addFinishTile, getChallengeMarkerStyle, getMarkerTexture, showChallengeMarker } from '../MapMarkers.js';
import { addPostLabel, addPumpLabel, registerMissionLabel } from '../PumpLabel.js';
import {
    addLevel1MapShadow,
    firefighterAnimations,
    level1Assets,
    level1MapImage,
    level1MapShadowImage,
    npcAnimations,
} from '../Level1Assets.js';
import {
    getLevel1ActionTiles,
    getTerrain,
    isOnTile,
    isWalkable,
    level1Map,
    tileToWorld,
    worldToTile,
} from '../Level1Map.js';

const cameraZoom = 1.15;
const waterLayerAlpha = 0.84;
const playerScale = 0.245;
const playerShadowOffsetY = 4;
const npcPost1Scale = 0.37;
const npcPost2Scale = 0.4;
const pumpDisplaySize = 52;
const pumpCyclePause = 100;

export default class Level1Scene extends Phaser.Scene {
    constructor({
        assetBaseUrl,
        onReady,
        onLoadError,
        onStateChange = () => {},
        onAudio = () => {},
        onDebugTeleport = () => {},
    }) {
        super('Level1Scene');
        this.challengeNumber = 1;
        this.requiredWater = 3;
        this.postWater = 0;
        this.hasDeliveredWater = false;
        this.assetBaseUrl = assetBaseUrl;
        this.onReady = onReady;
        this.onLoadError = onLoadError;
        this.onStateChange = onStateChange;
        this.onAudio = onAudio;
        this.onDebugTeleport = onDebugTeleport;
    }

    preload() {
        this.load.on('loaderror', (file) => {
            if (file.key === 'levelMap') {
                return;
            }

            this.onLoadError();
        });

        for (const [key, asset] of Object.entries(level1Assets)) {
            this.load.image(key, `${this.assetBaseUrl}/${asset.file}`);
        }

        this.load.image('levelMap', `${this.assetBaseUrl}/${level1MapImage}`);
        this.load.image('levelMapShadow', `${this.assetBaseUrl}/${level1MapShadowImage}`);
    }

    create() {
        if (Object.keys(level1Assets).some((key) => !this.textures.exists(key))) {
            return;
        }

        for (const [key, asset] of Object.entries(level1Assets)) {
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

        this.createAnimations();
        this.drawTerrain();
        this.drawGrid();
        this.drawMissionObjects();
        this.atmosphere = createLevel1Atmosphere(this);
        this.configureCamera();
        enableDebugTeleport(this, {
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
        ).setOrigin(0).setTileScale(0.45).setAlpha(waterLayerAlpha).setDepth(1);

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
        for (const [animation, definition] of Object.entries(firefighterAnimations)) {
            const key = `player-${animation}`;
            const isWalking = animation.startsWith('walk');
            const isIdle = animation.startsWith('idle');

            if (!this.anims.exists(key)) {
                this.anims.create({
                    key,
                    frames: definition.frames.map((frame) => ({
                        key: definition.texture,
                        frame,
                    })),
                    frameRate: isWalking ? 9 : isIdle ? 6 : 12,
                    repeat: isWalking || isIdle ? -1 : 0,
                });
            }
        }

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

        if (!this.anims.exists('pump-flow')) {
            this.anims.create({
                key: 'pump-flow',
                frames: ['idle', 'start', 'stream', 'flow', 'slow', 'drop']
                    .map((frame) => ({ key: 'waterPump', frame })),
                frameRate: 10,
                repeat: 0,
            });
        }

        if (!this.anims.exists('action-marker-pulse')) {
            this.anims.create({
                key: 'action-marker-pulse',
                frames: ['pulse1', 'pulse2', 'pulse3', 'pulse4', 'pulse5', 'pulse6']
                    .map((frame) => ({ key: 'actionMarker', frame })),
                frameRate: 8,
                repeat: -1,
            });
        }

        if (!this.anims.exists('water-pump-marker-pulse')) {
            this.anims.create({
                key: 'water-pump-marker-pulse',
                frames: ['pulse1', 'pulse2', 'pulse3', 'pulse4', 'pulse5', 'pulse6']
                    .map((frame) => ({ key: 'waterPumpAction', frame })),
                frameRate: 8,
                repeat: -1,
            });
        }
    }

    drawGrid() {
        const grid = this.add.graphics().setDepth(5);
        grid.lineStyle(1, 0x17382d, 0.22);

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
            .setDisplaySize(pumpDisplaySize, pumpDisplaySize)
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
        this.playerShadow = this.add.ellipse(
            playerPosition.x,
            playerPosition.y + playerShadowOffsetY,
            24,
            6,
            0x172b1b,
            0.24,
        ).setDepth(9);
        this.player = this.add.sprite(playerPosition.x, playerPosition.y, 'firefighterIdle', 'idle-north-1')
            .setOrigin(0.5, 0.9).setScale(playerScale).setDepth(10);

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

    configureCamera() {
        const camera = this.cameras.main;
        camera.setBounds(0, 0, level1Map.width, level1Map.height);
        camera.setZoom(cameraZoom);
        camera.setRoundPixels(true);
        camera.startFollow(this.player, true, 0.09, 0.09);
        camera.centerOn(this.player.x, this.player.y);
        enableMapCameraControls(this, level1Map);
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
        camera.startFollow(this.player, true, 0.09, 0.09);
        camera.centerOn(this.player.x, this.player.y);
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
        this.cameras.main.startFollow(this.player, true, 0.09, 0.09);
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
                        message: missionSuccess ? 'FINISH tercapai. Evaluasi misi selesai.'
                            : 'FINISH tercapai, tetapi tiga challenge dan evaluasi belum selesai.' };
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
                message: `Berhasil! Pos 2 menerima ${this.postWater} unit air. Lanjutkan ke evaluasi di FINISH.`,
            };
        }

        if (this.challengeNumber === 4 && isOnTile(this.playerColumn, this.playerRow, level1Map.finish)) {
            return { status: 'finish', reachedFinish: true, missionSuccess: this.hasDeliveredWater,
                message: 'FINISH tercapai. Evaluasi misi selesai.' };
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

        return 'Pergi ke Pos 2. Serahkan isi_air ke air_pos, lalu kosongkan tangki dengan isi_air = 0.';
    }

    addWaterAtPost(amount) {
        if (this.challengeNumber !== 2 || !isOnTile(this.playerColumn, this.playerRow, level1Map.post1Action)) {
            return { success: false, message: 'Berdirilah di penanda Pos 1 untuk menambah persediaan.' };
        }
        if (this.water !== 3 || amount !== 2) {
            return { success: false, message: 'Pos 1 menerima tangki berisi 3 unit, lalu menambah 2 unit menjadi 5.' };
        }
        this.setWater(this.water + amount);
        this.onAudio('water');
        return { success: true };
    }

    async fillWater(amount) {
        if (!isOnTile(this.playerColumn, this.playerRow, level1Map.waterAction)) {
            return {
                success: false,
                message: 'Untuk mengisi isi_air, berdirilah tepat di penanda biru dekat pompa.',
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
            if (!isLastCycle) this.onAudio('water');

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

    async move(direction) {
        const movement = {
            north: [0, -1],
            east: [1, 0],
            south: [0, 1],
            west: [-1, 0],
        }[direction];
        const targetColumn = this.playerColumn + movement[0];
        const targetRow = this.playerRow + movement[1];

        this.direction = direction;
        this.player.play(`player-walk-${direction}`, true)
            .setOrigin(0.5, 0.9)
            .setScale(playerScale);

        if (!isWalkable(targetColumn, targetRow)) {
            this.onAudio('blocked');
            this.setPlayerIdle(direction);
            return false;
        }

        const targetPosition = tileToWorld(targetColumn, targetRow);
        this.playerColumn = targetColumn;
        this.playerRow = targetRow;
        this.onAudio('step');

        await new Promise((resolve) => {
            this.tweens.add({
                targets: this.player,
                x: targetPosition.x,
                y: targetPosition.y,
                duration: 230,
                ease: 'Linear',
                onUpdate: () => this.syncPlayerShadow(),
                onComplete: () => {
                    this.setPlayerIdle(direction);
                    resolve();
                },
            });
        });
        this.publishState();
        return true;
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

    getDirectionTo(target) {
        const horizontal = target.column < this.playerColumn
            ? 'west'
            : target.column > this.playerColumn ? 'east' : '';
        const vertical = target.row < this.playerRow
            ? 'north'
            : target.row > this.playerRow ? 'south' : '';

        if (vertical && horizontal) {
            return `${vertical}-${horizontal}`;
        }

        return vertical || horizontal;
    }

    setPlayerIdle(direction) {
        const walkDirection = direction.includes('-')
            ? direction.split('-')[1]
            : direction;
        this.player
            .play(`player-idle-${walkDirection}`, true)
            .setOrigin(0.5, 0.9)
            .setScale(playerScale);
        this.syncPlayerShadow();
    }

    teleportForTesting(column, row) {
        this.tweens.killTweensOf(this.player);
        const position = tileToWorld(column, row);
        this.playerColumn = column;
        this.playerRow = row;
        this.player.setPosition(position.x, position.y);
        this.setPlayerIdle(this.direction ?? 'north');
        this.publishState();
        this.cameras.main.startFollow(this.player, true, 0.09, 0.09).centerOn(position.x, position.y);
    }

    syncPlayerShadow() {
        this.playerShadow.setPosition(
            this.player.x,
            this.player.y + playerShadowOffsetY,
        );
    }

    wait(duration) {
        return new Promise((resolve) => this.time.delayedCall(duration, resolve));
    }

    playPlayerAnimation(key) {
        return new Promise((resolve) => {
            this.player.once(Phaser.Animations.Events.ANIMATION_COMPLETE, resolve);
            this.player.play(key, true)
                .setOrigin(0.5, 0.9)
                .setScale(playerScale);
        });
    }

    async resetChallenge(challengeNumber = this.challengeNumber, animateReset = false) {
        this.tweens.killTweensOf(this.player);

        if (animateReset) {
            await this.playPlayerAnimation('player-reset');
        }

        const checkpoints = {
            1: { ...level1Map.start, water: 0 },
            2: { ...level1Map.waterAction, direction: 'north', water: 3 },
            3: { ...level1Map.post1Action, direction: 'east', water: 5 },
            4: { ...level1Map.post2Action, direction: 'east', water: 0, postWater: 5 },
        };
        const checkpoint = checkpoints[challengeNumber] ?? checkpoints[1];
        const checkpointPosition = tileToWorld(checkpoint.column, checkpoint.row);
        this.playerColumn = checkpoint.column;
        this.playerRow = checkpoint.row;
        this.direction = checkpoint.direction;
        this.player.setPosition(checkpointPosition.x, checkpointPosition.y)
            .stop().setTexture('firefighterIdle', `idle-${this.direction}-1`).setScale(playerScale);
        this.syncPlayerShadow();
        this.water = checkpoint.water;
        this.postWater = checkpoint.postWater ?? 0;
        this.hasDeliveredWater = challengeNumber === 4;
        this.setChallenge(challengeNumber);
        this.pump.stop().setFrame('idle');
        this.npcPost1.play('npc-post1-idle', true);
        this.npcPost2.play('npc-post2-idle', true);
        this.cameras.main.startFollow(this.player, true, 0.09, 0.09);
        this.cameras.main.centerOn(checkpointPosition.x, checkpointPosition.y);
        await this.playPlayerAnimation('player-spawn');
        this.setPlayerIdle(this.direction);
    }
}
