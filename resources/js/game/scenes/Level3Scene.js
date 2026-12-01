import Level2Scene from './Level2Scene.js';
import {
    level3Assets,
    level3MapForegroundImage,
    level3MapImage,
    level3MapShadowImage,
    bekantanPlayerFacing,
} from '../levels/level3/Level3Assets.js';
import { level3Map, isLevel3Walkable, level3TileToWorld, level3WorldToTile } from '../levels/level3/Level3Map.js';
import challenges, { getLevel3WaterTarget, shouldShowLevel3RouteMarker } from '../levels/level3/Level3Challenges.js';
import {
    Level3Mission,
    canRescueLevel3Bekantan,
} from '../levels/level3/Level3Mission.js';
import { executeLevel3Program, validateLevel3Behavior, getLevel3Features } from '../levels/level3/Level3Validator.js';
import { addFireLabel, addPostLabel, registerMissionLabel } from '../world/PumpLabel.js';
import {
    getBekantanFollowDepth,
    getBekantanHomeAppearance,
    getBekantanRescuedAppearance,
} from '../levels/level3/Level3BekantanAppearance.js';
import {
    createLevel3RouteFog,
    isLevel3RouteFogTile,
    level3RouteFogCameraTargets,
    shouldBlockLevel3RouteFog,
} from '../levels/level3/Level3RouteFog.js';

import {
    createLevel3ObservationSmoke,
    revealLevel3ObservationSmoke,
    shouldShowLevel3ObservationSmoke,
} from '../levels/level3/Level3ObservationSmoke.js';
import { skipLevel3Mission } from '../levels/level3/Level3Debug.js';

// Bekantan yang menunggu tidak boleh menutup sprite pemadam (depth pemain = 9).
const BEKANTAN_STATIC_DEPTH = 8.5;

export default class Level3Scene extends Level2Scene {
    constructor(options) {
        super(options, {
            sceneKey: 'Level3Scene', map: level3Map, challenges,
            assets: level3Assets, mapImage: level3MapImage,
            mapForegroundImage: level3MapForegroundImage,
            mapShadowImage: level3MapShadowImage, isWalkable: isLevel3Walkable,
            tileToWorld: level3TileToWorld,
            worldToTile: level3WorldToTile, debugIsWalkable: isLevel3Walkable,
        });
        this.mission = new Level3Mission();
        this.isWalkable = (column, row) => isLevel3Walkable(column, row)
            && (!this.isRouteFogTile(column, row) || !this.isRouteFogLocked());
        this.onCheckpoint = options.onCheckpoint ?? (() => {});
        this.onBranch = options.onBranch ?? (() => {});
        this.onDebugTeleport = options.onDebugTeleport ?? (() => {});
        this.savedCheckpoint = options.savedCheckpoint;
        this.routeFogCleared = false;
        this.finalRescueDialogueShown = false;
        this.routeFogTransitionActive = false;
        this.debugProgressActive = false;
    }

    createAnimations() {
        super.createAnimations();
        for (const state of ['worried', 'rescued']) {
            this.anims.create({
                key: `bekantan-${state}-idle`,
                frames: [1, 2, 3, 4, 5].map(number => ({ key: 'bekantan', frame: `${state}${number}` })),
                frameRate: 4, repeat: -1,
            });
        }
        for (const [direction, sheet] of Object.entries(bekantanPlayerFacing)) {
            for (const state of ['worried', 'rescued']) {
                this.anims.create({
                    key: `bekantan-${state}-${direction}`,
                    frames: [1, 2, 3, 4, 5].map(number => ({ key: sheet.texture, frame: `${state}${number}` })),
                    frameRate: 6, repeat: -1,
                });
            }
            this.anims.create({
                key: `bekantan-hop-${direction}`,
                frames: [1, 2, 3, 4, 5].map(number => ({ key: sheet.texture, frame: `rescued${number}` })),
                frameRate: 10, repeat: 0,
            });
        }
        // Delapan frame untuk bekantan yang berhenti mengikuti pemain.
        this.anims.create({
            key: 'bekantan-diam',
            frames: [1, 2, 3, 4, 5, 6, 7, 8].map(number => ({ key: 'bekantanDiam', frame: `diam${number}` })),
            frameRate: 8, repeat: -1,
        });
    }

    // Level 3 hanya memiliki pompa di persimpangan tengah.
    drawPumpStation() {}

    drawEvaluationPump() {
        super.drawEvaluationPump();
        this.pump = this.evaluationPump;
        this.pumpLabel = this.evaluationPumpLabel;
        this.pumpMarker = this.evaluationPumpMarker;
    }

    teleportForTesting(column, row) {
        this.tweens.killTweensOf(this.player);
        const target = this.activeStep?.target;
        const reachedObjective = target?.column === column && target?.row === row;
        const position = this.positionPlayer(column, row);
        this.mission.column = column;
        this.mission.row = row;
        this.setPlayerIdle(this.direction ?? 'east');
        this.checkArrival();
        this.updateFires();
        this.publishState();
        this.followPlayer(position);
        return { reachedObjective };
    }

    drawMissionObjects() {
        super.drawMissionObjects();
        this.bekantanSprites = {};
        for (const [number, animal] of Object.entries(this.map.bekantan)) {
            const home = getBekantanHomeAppearance(animal);
            const sprite = this.add.sprite(home.x, home.y, 'bekantan', 'worried1')
                .setOrigin(0.5, 0.9).setDisplaySize(home.size, home.size).setDepth(BEKANTAN_STATIC_DEPTH)
                .setFlipX(home.flipX)
                .play('bekantan-worried-idle');
            sprite.setData('home', { x: home.x, y: home.y });
            this.bekantanSprites[number] = sprite;
        }
        this.objectiveMarker = this.add.sprite(0, 0, 'actionMarker', 'pulse1')
            .setDisplaySize(28, 28).setDepth(7).play('level2-marker');
        const crossing = level3TileToWorld(this.map.crossing.column, this.map.crossing.row);
        this.routeMarker = this.add.sprite(crossing.x, crossing.y, 'actionMarker', 'pulse1')
            .setDisplaySize(24, 24).setDepth(7).play('level2-marker');
        this.createRouteFog();
        this.observationSmoke = createLevel3ObservationSmoke(this);
        this.postLabel = registerMissionLabel(
            this,
            addFireLabel(this, 610, 420, 'POS EVAKUASI', 'above'),
            this.map.post,
        );
        this.locationLabels = [
            [this.map.tower, 'MENARA PENGAMATAN'],
            [this.map.crossing, 'PERSIMPANGAN'],
            [this.map.northCrossing, 'PERSIMPANGAN'],
            [this.map.evaluationStart, 'CHECKPOINT AMAN'],
            [this.map.finish, 'FINISH'],
        ].map(([target, text]) => {
            const point = level3TileToWorld(target.column, target.row);
            return registerMissionLabel(this, addPostLabel(this, point.x, point.y, text), target);
        });
    }

    createRouteFog() {
        this.routeFog = createLevel3RouteFog(this);
    }


    isRouteFogTile(column, row) {
        const phase = Number(this.mission?.challenge) >= 3 ? 'upper-right' : 'lower';
        return isLevel3RouteFogTile(column, row, phase);
    }

    isRouteFogLocked() {
        const challenge = this.mission?.challenge;
        const phase = Number(challenge) >= 3 ? 'upper-right' : 'lower';
        return !this.routeFogCleared && shouldBlockLevel3RouteFog(challenge, phase);
    }

    update(time, delta) {
        super.update(time, delta);
        this.postLabel?.setZoom(this.cameras.main.zoom);
        for (const label of this.locationLabels ?? []) label.setZoom(this.cameras.main.zoom);
        if (!this.routeFogTransitionActive) this.routeFog?.setVisible(this.isRouteFogLocked());
        this.updateFollowingBekantan();
    }

    // Bekantan mengikuti jejak petak pemain. Gerak per petak mencegahnya memotong
    // tikungan, menembus pemain, atau keluar dari jalur jembatan.
    updateFollowingBekantan() {
        const following = Number(this.mission.following);
        const hasFollowing = Number.isInteger(following) && this.mission.following !== null;
        if (!this.player) return;

        // Bekantan yang sudah di pos atau belum diselamatkan harus kembali ke tempat asalnya.
        for (const [number, sprite] of Object.entries(this.bekantanSprites)) {
            if (hasFollowing && Number(number) === following) continue;
            if (sprite.bekantanFollowing) {
                sprite.bekantanFollowing = false;
                sprite.bekantanBusy = false;
                this.resetBekantanSprite(number, sprite);
            }
        }
        if (!hasFollowing) return;

        const sprite = this.bekantanSprites[following];
        if (!sprite) return;
        sprite.bekantanFollowing = true;
        const animal = this.map.bekantan[following];
        const size = animal.sheetSize ?? animal.size;
        sprite.setDisplaySize(size, size)
            .setDepth(getBekantanFollowDepth(sprite.y, this.player.y));

        if (!sprite.bekantanBusy && sprite.anims?.currentAnim?.key !== 'bekantan-diam') {
            const facing = bekantanPlayerFacing[this.direction ?? 'east'];
            sprite.play('bekantan-diam', true).setFlipX(facing.flipX);
        }
    }

    moveFollowingBekantan(direction, target) {
        const following = Number(this.mission.following);
        const sprite = this.bekantanSprites?.[following];
        if (!sprite || this.mission.following === null) return Promise.resolve();

        const facing = bekantanPlayerFacing[direction];
        const animal = this.map.bekantan[following];
        sprite.bekantanFollowing = true;
        sprite.bekantanBusy = true;
        sprite.setDisplaySize(animal.sheetSize ?? animal.size, animal.sheetSize ?? animal.size)
            .setFlipX(facing.flipX)
            .setDepth(getBekantanFollowDepth(target.y, this.player.y))
            .play(`bekantan-hop-${direction}`, true);

        this.tweens.killTweensOf(sprite);
        return new Promise(resolve => this.tweens.add({
            targets: sprite,
            x: target.x,
            y: target.y,
            duration: 230,
            ease: 'Linear',
            onUpdate: () => sprite.setDepth(getBekantanFollowDepth(sprite.y, this.player.y)),
            onComplete: () => {
                sprite.bekantanBusy = false;
                sprite.setDepth(getBekantanFollowDepth(sprite.y, this.player.y));
                resolve();
            },
        }));
    }

    async move(direction) {
        const offsets = {
            north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0],
        };
        const [columnOffset, rowOffset] = offsets[direction];
        const canMove = this.isWalkable(
            this.playerColumn + columnOffset,
            this.playerRow + rowOffset,
        );
        if (!canMove) return super.move(direction);

        const previousPlayerPosition = { x: this.player.x, y: this.player.y };
        const followerMove = this.moveFollowingBekantan(direction, previousPlayerPosition);
        const [moved] = await Promise.all([super.move(direction), followerMove]);
        return moved;
    }

    // Mengembalikan bekantan yang tidak sedang mengikuti pemain ke habitat atau pos evakuasi.
    resetBekantanSprite(number, sprite) {
        const delivered = this.mission.rescued.includes(Number(number));
        const home = getBekantanHomeAppearance(this.map.bekantan[number]);
        const target = delivered
            ? getBekantanRescuedAppearance(this.map.bekantan[number])
            : home;
        const targetX = target.x;
        const targetY = target.y;
        if (sprite.x === targetX && sprite.y === targetY && !sprite.bekantanBusy
            && sprite.displayWidth === target.size && sprite.displayHeight === target.size
            && sprite.flipX === target.flipX
            && sprite.anims?.currentAnim?.key === `bekantan-${delivered ? 'rescued' : 'worried'}-idle`) return;

        this.tweens.killTweensOf(sprite);
        sprite.bekantanBusy = false;
        sprite.setPosition(targetX, targetY)
            .setDisplaySize(target.size, target.size)
            .setDepth(BEKANTAN_STATIC_DEPTH)
            .setFlipX(target.flipX)
            .play(`bekantan-${delivered ? 'rescued' : 'worried'}-idle`, true);
    }

    get activeStep() { return challenges[this.challengeNumber].steps[this.mission.step]; }

    setChallenge(challengeNumber) {
        if (this.mission.challenge !== challengeNumber) {
            const { attempts, hintsUsed } = this.mission;
            this.mission = new Level3Mission(challengeNumber);
            Object.assign(this.mission, { attempts, hintsUsed, column: this.playerColumn, row: this.playerRow });
            this.mission.saveCheckpoint();
            if (!this.debugProgressActive) this.onCheckpoint(this.mission.checkpoint);
        }
        this.challengeNumber = challengeNumber;
        this.requiredWater = this.mission.requiredWater;
        this.water = this.mission.water;
        this.sprays = this.mission.sprays[this.mission.fireNumber];
        const showObservationSmoke = shouldShowLevel3ObservationSmoke(
            this.mission.challenge,
            this.mission.step,
        );
        this.observationSmoke?.setAlpha(1).setVisible(showObservationSmoke);
        this.updateFires();
        this.publishState();
    }

    revealObservedFire(reducedMotion = false) {
        return revealLevel3ObservationSmoke(this, this.observationSmoke, reducedMotion);
    }

    updateFires() {
        if (!this.fires) return;
        const m = this.mission;
        for (const [number, sprite] of Object.entries(this.fires)) {
            const completed = m.sprays[number] >= challenges[number].requiredWater;
            if (completed) sprite.stop().setFrame('extinguished');
            else sprite.play(`${challenges[number].texture}-burn`, true);
            this.fireLabels[number].setText(completed ? `API ${number === '4' ? 3 : number} • PADAM`
                : `API ${number === '4' ? 3 : number} • ${challenges[number].requiredWater - m.sprays[number]}×`)
                .setTheme(completed ? 'completed' : Number(number) === m.fireNumber ? 'fire' : 'fireInactive');
            // Sprite api tetap terlihat sebagai kondisi dunia; marker merah hanya memakai objectiveMarker aktif.
            this.fireMarkers[number].setVisible(false);
        }
        for (const [number, sprite] of Object.entries(this.bekantanSprites ?? {})) {
            const following = this.mission.following !== null && Number(this.mission.following) === Number(number);
            if (following) continue;
            sprite.bekantanFollowing = false;
            this.resetBekantanSprite(number, sprite);
        }
        const target = this.activeStep?.target;
        if (target) {
            for (const [number, fire] of Object.entries(this.map.fires)) {
                if (fire.action.column === target.column && fire.action.row === target.row) {
                    this.fireMarkers[number].setVisible(false);
                }
            }
            const isPump = target.column === this.map.pump.action.column && target.row === this.map.pump.action.row;
            const isCrossing = [this.map.crossing, this.map.northCrossing]
                .some(crossing => target.column === crossing.column && target.row === crossing.row);
            const point = level3TileToWorld(target.column, target.row);
            this.objectiveMarker.setPosition(point.x, point.y).setVisible(!isPump && !isCrossing);
        } else {
            this.objectiveMarker?.setVisible(false);
        }
        const needsWater = getLevel3WaterTarget(m.challenge, m.step) !== null;
        this.pumpMarker?.setVisible(needsWater).setAlpha(1);
        const routeTarget = m.challenge === 3 ? this.map.northCrossing : this.map.crossing;
        const routePoint = level3TileToWorld(routeTarget.column, routeTarget.row);
        this.routeMarker?.setPosition(routePoint.x, routePoint.y)
            .setVisible(shouldShowLevel3RouteMarker(m.challenge, m.step));
        if (!this.routeFogTransitionActive) this.routeFog?.setVisible(this.isRouteFogLocked());
        this.finishTile?.setAlpha(m.canFinish() ? 1 : 0.35);
    }

    publishState() {
        const m = this.mission;
        // Renderer pompa memperbarui air satu unit setiap siklus.
        m.water = this.water;
        m.column = this.playerColumn ?? m.column;
        m.row = this.playerRow ?? m.row;
        const definition = challenges[m.challenge];
        const world = m.world;
        this.onStateChange({
            water: m.water, sprays: m.sprays[m.fireNumber], requiredWater: m.requiredWater,
            atPump: this.isAt(this.map.pump.action) || this.isAt(this.map.evaluationPump.action),
            atFire: this.isAt(this.map.fires[m.fireNumber].action), atFinish: this.isAt(this.map.finish),
            fireOut: world.api_padam, apiPadam: world.api_padam, routeSafe: m.routeSafe,
            animalTrapped: world.bekantan_terjebak, rescuedCount: m.rescued.length,
            extinguishedCount: [1, 2, 4].filter(n => m.sprays[n] === challenges[n].requiredWater).length,
            bekantanStatus: m.following ? 'mengikuti' : m.rescued.includes(m.fireNumber) ? 'di pos' : 'terjebak',
            step: m.step, totalSteps: definition.steps.length,
            hud: this.activeStep?.hud ?? [],
            instruction: this.activeStep?.instruction ?? 'Challenge selesai. Lanjutkan operasi berikutnya.',
            atObjective: this.activeStep ? this.isAt(this.activeStep.target) : false,
            fireNearby: Object.entries(this.map.fires).some(([n, fire]) => m.sprays[n] < challenges[n].requiredWater
                && Math.abs(m.column - fire.action.column) <= 2 && Math.abs(m.row - fire.action.row) <= 2),
        });
    }

    markChallengeComplete() {
        this.objectiveMarker.setVisible(false);
    }

    // Satu-satunya pintu perpindahan submisi: state checkpoint diambil setelah aksi nyata selesai.
    completeStep() {
        this.mission.step += 1;
        if (this.challengeNumber === 3 && this.mission.step === 2) this.mission.routeSafe = true;
        this.publishState();
        if (this.activeStep) {
            this.mission.saveCheckpoint();
            this.onCheckpoint(this.mission.checkpoint);
        }
        this.updateFires();
        this.onAudio('target');
    }

    transitionRouteFogToUpperRight(reducedMotion = false, onComplete = () => {}) {
        const camera = this.cameras.main;
        const fog = this.routeFog;
        const panDuration = reducedMotion ? 0 : 700;
        const holdDuration = reducedMotion ? 0 : 650;
        const fadeDuration = reducedMotion ? 0 : 350;
        const lowerTarget = level3TileToWorld(
            level3RouteFogCameraTargets.lower.column,
            level3RouteFogCameraTargets.lower.row,
        );
        const crossingTarget = level3TileToWorld(
            level3RouteFogCameraTargets.upperRight.column,
            level3RouteFogCameraTargets.upperRight.row,
        );

        this.routeFogTransitionEvent?.remove(false);
        this.routeFogTransitionEvent = null;
        this.routeFogTransitionActive = true;
        this.missionCameraActive = true;
        camera.stopFollow();
        camera.panEffect.reset();
        fog?.setAlpha(1).setVisible(true).setPhase?.('lower');

        const wait = (duration, callback) => {
            if (duration <= 0) {
                callback();
                return;
            }
            this.routeFogTransitionEvent = this.time.delayedCall(duration, callback);
        };
        const panTo = (target, callback) => {
            camera.panEffect.reset();
            if (panDuration <= 0) {
                camera.centerOn(target.x, target.y);
                callback();
                return;
            }
            camera.pan(target.x, target.y, panDuration, 'Sine.easeInOut', true);
            wait(panDuration, callback);
        };
        const finish = () => panTo({ x: this.player.x, y: this.player.y }, () => {
            this.routeFogTransitionEvent = null;
            this.routeFogTransitionActive = false;
            this.missionCameraActive = false;
            this.followPlayer();
            onComplete();
        });
        const revealUpperRightFog = () => {
            fog?.setPhase?.('upper-right');
            panTo(crossingTarget, () => {
                if (!fog?.fadeIn) {
                    wait(holdDuration, finish);
                    return;
                }
                fog.fadeIn(fadeDuration, () => wait(holdDuration, finish));
            });
        };

        panTo(lowerTarget, () => wait(holdDuration, () => {
            if (!fog) {
                revealUpperRightFog();
                return;
            }
            fog.fadeOut(fadeDuration, revealUpperRightFog);
        }));
    }

    checkArrival() {
        const m = this.mission;
        const c = m.challenge, s = m.step;
        if (this.isAt(this.map.post) && m.following) m.deliver();
        if (m.rescued.length === 3 && !this.routeFogCleared) {
            this.routeFogCleared = true;
            this.routeFog?.fadeOut?.(450);
        }
        const arrival = (c === 1 && s === 0) || (c === 2 && s === 0)
            || (c === 3 && [0, 4].includes(s)) || (c === 4 && [0, 3].includes(s));
        const delivery = ((c === 1 || c === 2) && s === 5) || (c === 4 && s === 2);
        if (this.activeStep && this.isAt(this.activeStep.target)
            && ((arrival && (c !== 4 || s !== 3 || m.canFinish()))
                || (delivery && m.rescued.includes(m.fireNumber)))) this.completeStep();
    }

    async runCommands(commands, onCommandComplete = () => {}) {
        this.cameras.main.panEffect.reset();
        const m = this.mission;
        const stage = this.activeStep;
        if (!stage) return { status: 'success', missionSuccess: true, message: 'Challenge selesai.' };
        const features = getLevel3Features(commands);
        // Gerakan bebas dapat membawa pemain ke target. Program keputusan diuji sebelum mengubah map.
        const decision = features.hasIf;
        if (decision) {
            if (!stage.behavior) return this.commandError('Selesaikan tujuan submisi yang sedang aktif terlebih dahulu.');
            if (!this.isAt(stage.target)) return this.commandError('Datangi penanda submisi sebelum menjalankan keputusan.');
            const behavior = validateLevel3Behavior(commands, stage.behavior);
            if (!behavior.valid) return this.commandError(behavior.message);
            if (stage.behavior === 'water' && !features.hasLoop) return this.commandError('Gunakan for untuk mengulang semprotan di dalam pemeriksaan air.');
        }
        // Cek dulu pada salinan state. Tanpa ini, semprotan terakhir yang berlebih
        // baru gagal setelah api sudah telanjur padam sehingga submisi bisa macet.
        try {
            await executeLevel3Program(commands, {
                ...m.world,
                sisa_api: m.requiredWater - m.sprays[m.fireNumber],
            });
        } catch (error) {
            return this.commandError(error.message);
        }
        this.followPlayer();
        const world = { ...m.world, sisa_api: m.requiredWater - m.sprays[m.fireNumber] };
        const startStep = m.step;
        const spraysBeforeRun = m.sprays[m.fireNumber];
        try {
            await executeLevel3Program(commands, world, async command => {
                if (command.type === 'branch') {
                    this.onBranch(command);
                    await new Promise(resolve => this.time.delayedCall(140, resolve));
                } else if (command.type === 'move') {
                    if (!await this.move(command.direction)) {
                        const error = new Error('Jalur di depan tidak dapat dilewati. Jika tertutup kabut, gunakan cabang else dan pilih jalan alternatif.');
                        error.collision = true;
                        throw error;
                    }
                } else if (command.type === 'setWater') {
                    const pump = this.isAt(this.map.pump.action) ? this.pump
                        : this.isAt(this.map.evaluationPump.action) ? this.evaluationPump : null;
                    if (!pump) throw new Error('Pengisian air hanya boleh dilakukan di penanda pompa.');
                    if (!((m.challenge === 1 && m.step === 1) || (m.challenge === 2 && m.step === 2)
                        || (m.challenge === 3 && m.step === 3))) throw new Error('Ikuti urutan submisi sebelum mengisi air kembali.');
                    const target = getLevel3WaterTarget(m.challenge, m.step);
                    if (command.amount !== target) {
                        throw new Error(`Kamu mengisi isi_air = ${command.amount}, tetapi misi membutuhkan tepat ${target} unit air. Ganti menjadi isi_air = ${target}, lalu jalankan kembali.`);
                    }
                    await this.fillWater(command.amount, pump);
                    m.water = this.water;
                } else if (command.type === 'spray') {
                    const allowed = (m.challenge === 1 && m.step === 3 && features.hasLoop)
                        || (m.challenge === 2 && m.step === 3 && decision)
                        || (m.challenge === 4 && m.step === 1 && decision);
                    if (!allowed) throw new Error('Pemadaman harus mengikuti submisi dan menggunakan perulangan serta pemeriksaan yang diminta.');
                    if (!this.isAt(this.map.fires[m.fireNumber].action)) throw new Error('Berdiri di penanda api aktif sebelum menyemprot.');
                    if (m.water < 1) throw new Error('Air tidak cukup. Gunakan Ulangi untuk kembali ke checkpoint submisi.');
                    if (m.world.api_padam) throw new Error('Api sudah padam. Hindari semprotan berlebih.');
                    await this.spray();
                } else if (command.type === 'rescue') {
                    if (!decision || !['rescue', 'nested', 'habitat', 'evaluation'].includes(stage.behavior)) throw new Error('Periksa kondisi satwa dan api dengan percabangan yang sesuai.');
                    if (!this.isAt(this.map.fires[m.fireNumber].action)
                        || !canRescueLevel3Bekantan(stage.behavior, m.world)) {
                        throw new Error('Penyelamatan belum aman. Periksa api, akses, dan posisi pemain.');
                    }
                    m.following = m.fireNumber;
                    this.onAudio('target');
                } else if (command.type === 'patrol') {
                    if (m.world.bekantan_terjebak) throw new Error('Masih ada bekantan terjebak. Periksa kondisi sebelum melanjutkan patroli.');
                }
                Object.assign(world, m.world, { sisa_api: m.requiredWater - m.sprays[m.fireNumber] });
                this.updateFires();
                this.publishState();
                onCommandComplete(command);
            });
            if (decision && stage.behavior === 'evaluation') m.evaluationPassed = true;
            // Setiap Run menyelesaikan paling banyak satu keputusan; marker kedatangan boleh berantai.
            const evaluationDecisionComplete = stage.behavior !== 'evaluation' || m.following !== null;
            if ((decision && evaluationDecisionComplete) || (m.challenge === 1 && startStep === 1 && m.water === 4)
                || (m.challenge === 2 && startStep === 2 && m.water === 5)
                || (m.challenge === 3 && startStep === 3 && m.water === 5)
                || (m.challenge === 1 && startStep === 3 && m.world.api_padam)) this.completeStep();
            this.checkArrival();
            this.updateFires();
            this.publishState();
            const missionSuccess = m.step === challenges[m.challenge].steps.length;
            const routeTransition = this.challengeNumber === 2 && missionSuccess;
            const fogCleared = this.routeFogCleared && m.rescued.length === 3 && !this.finalRescueDialogueShown;
            const remainingSprays = m.requiredWater - m.sprays[m.fireNumber];
            const partialExtinguish = m.sprays[m.fireNumber] > spraysBeforeRun && remainingSprays > 0;
            if (fogCleared) this.finalRescueDialogueShown = true;
            return { status: missionSuccess ? 'success' : 'progress', missionSuccess,
                reachedFinish: missionSuccess && m.challenge === 4,
                routeTransition,
                fogCleared,
                message: fogCleared
                    ? 'Kabut yang menutupi habitat telah hilang. Bekantan ketiga berhasil diselamatkan, seluruh api telah padam, dan ketiga bekantan aman di Pos Evakuasi.'
                    : missionSuccess ? m.challenge === 4
                    ? 'Tiga api telah padam, tiga bekantan tiba di pos dengan selamat, dan seluruh pemeriksaan evaluasi lulus. Suaka bekantan aman kembali. PyroRescue selesai!'
                    : `Challenge ${m.challenge} selesai. Jalur operasi berikutnya sudah terbuka dan checkpoint tersimpan.`
                    : partialExtinguish
                        ? `Api belum padam. Sisa ${remainingSprays} semprotan. Gunakan kode yang sama lagi dengan jumlah semprotan yang tersisa.`
                        : this.activeStep.instruction };
        } catch (error) { return this.commandError(error.message, error.collision); }
        finally { this.onBranch(null); }
    }

    commandError(message, collision = false) { return { status: 'error', collision, missionSuccess: false, message }; }

    async spray() {
        // Renderer Level 2 memilih api berdasarkan nomor challenge. C3 tidak menyemprot.
        await super.spray();
        this.mission.water = this.water;
        this.mission.sprays[this.mission.fireNumber] = this.sprays;
        this.updateFires();
        this.publishState();
    }

    async resetChallenge(challengeNumber = this.challengeNumber, animateReset = false, restartLevel = false) {
        if (animateReset) await this.playPlayerAnimation('reset');
        if (restartLevel) {
            this.mission = new Level3Mission(1);
            this.savedCheckpoint = null;
        } else if (this.savedCheckpoint?.challenge === challengeNumber) {
            this.mission = new Level3Mission(challengeNumber, this.savedCheckpoint);
            this.savedCheckpoint = null;
        } else if (this.mission.challenge === challengeNumber) this.mission.restoreCheckpoint();
        else this.mission = new Level3Mission(challengeNumber);
        const m = this.mission;
        this.routeFogCleared = m.rescued.length === 3;
        this.finalRescueDialogueShown = this.routeFogCleared;
        this.playerColumn = m.column;
        this.playerRow = m.row;
        this.pump.stop().setFrame('idle');
        this.evaluationPump.stop().setFrame('idle');
        const position = this.positionPlayer(m.column, m.row);
        this.setChallenge(challengeNumber);
        if (!this.routeFogCleared) {
            this.routeFog?.setAlpha(1).setVisible(this.isRouteFogLocked());
            this.routeFog?.transitionTo?.(challengeNumber >= 3 ? 'upper-right' : 'lower', 0);
        }
        if (this.routeFogCleared) this.routeFog?.setAlpha(0).setVisible(false);
        this.followPlayer(position);
        await this.playPlayerAnimation('spawn');
        this.setPlayerIdle(this.isAt(this.map.start) ? this.map.start.direction : 'north');
    }

    enableDebugProgress() {
        this.debugProgressActive = true;
    }

    debugSnapshot() {
        return this.mission.snapshot();
    }

    debugSkipMission() {
        this.enableDebugProgress();
        const result = skipLevel3Mission(this.mission);
        const m = this.mission;
        this.playerColumn = m.column;
        this.playerRow = m.row;
        this.water = m.water;
        this.sprays = m.sprays[m.fireNumber];
        const position = this.positionPlayer(m.column, m.row);
        this.routeFogCleared = m.rescued.length === 3;
        if (this.routeFogCleared) this.routeFog?.setAlpha(0).setVisible(false);
        this.updateFires();
        this.publishState();
        this.followPlayer(position);
        return result;
    }

    debugRestoreMission(snapshot) {
        this.enableDebugProgress();
        this.mission = new Level3Mission(snapshot.challenge, snapshot);
        const m = this.mission;
        this.playerColumn = m.column;
        this.playerRow = m.row;
        this.water = m.water;
        this.sprays = m.sprays[m.fireNumber];
        this.routeFogCleared = m.rescued.length === 3;
        this.finalRescueDialogueShown = this.routeFogCleared;
        const position = this.positionPlayer(m.column, m.row);
        this.setChallenge(m.challenge);
        if (this.routeFogCleared) {
            this.routeFog?.setAlpha(0).setVisible(false);
        } else {
            this.routeFog?.setAlpha(1).setVisible(this.isRouteFogLocked());
            this.routeFog?.transitionTo?.(m.challenge >= 3 ? 'upper-right' : 'lower', 0);
        }
        this.updateFires();
        this.publishState();
        this.followPlayer(position);
    }
}
