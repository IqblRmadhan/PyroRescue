import {
    effectsMutedKey,
    getAudioStorage,
    musicMutedKey,
    readAudioPreference,
    saveAudioPreference,
} from './AudioPreferences.js';
import { findMusicTrack, readMusicTrack, saveMusicTrack } from './MusicTracks.js';

const masterVolume = 1.35;
const sourceVolume = 1;
const audioCueVolumes = Object.freeze({
    run: 0.45,
    pump: 1.12,
});

export const audioCueFiles = Object.freeze({
    uiClick: 'ui-click.wav',
    typing: 'typing.wav',
    storyNext: 'story-next.wav',
    run: 'run.wav',
    clear: 'clear.wav',
    hint: 'hint.wav',
    reset: 'reset.wav',
    step: 'step.wav',
    blocked: 'blocked.wav',
    damage: 'damage.wav',
    pump: 'pump.wav',
    water: 'water.wav',
    spray: 'spray.wav',
    fireOut: 'fire-out.wav',
    commandError: 'command-error.wav',
    target: 'target.wav',
    challengeComplete: 'challenge-complete.wav',
    levelComplete: 'level-complete.wav',
});

export const backgroundAudioFiles = Object.freeze({
    music: 'music-loop.wav',
});

export const proximityAudioFiles = Object.freeze({
    fire: 'fire.wav',
});

export const audioCueNames = Object.freeze(Object.keys(audioCueFiles));
const audioCueSet = new Set(audioCueNames);

export function getAudioFileName(cueName) {
    return audioCueFiles[cueName] ?? null;
}

export function getAudioButtonPresentation(channel, muted) {
    if (channel === 'music') {
        return muted
            ? { icon: '🔇', label: 'Musik', ariaLabel: 'Nyalakan musik game', pressed: false }
            : { icon: '🔊', label: 'Musik', ariaLabel: 'Matikan musik game', pressed: true };
    }
    return muted
        ? { icon: '🔇', label: 'SFX', ariaLabel: 'Nyalakan efek suara dan karakter', pressed: false }
        : { icon: '🔊', label: 'SFX', ariaLabel: 'Matikan efek suara dan karakter', pressed: true };
}

function getAudioBaseUrl() {
    return globalThis.document?.body?.dataset.audioBaseUrl ?? '/assets/audio';
}

export function createWebAudioEngine({
    AudioContextClass = globalThis.AudioContext ?? globalThis.webkitAudioContext,
    fetchFile = globalThis.fetch?.bind(globalThis),
    baseUrl = getAudioBaseUrl(),
    now = () => Date.now(),
    retryDelayMs = 10_000,
} = {}) {
    if (!AudioContextClass || !fetchFile) return null;

    const context = new AudioContextClass();
    const masterGain = context.createGain();
    masterGain.gain.value = masterVolume;
    masterGain.connect(context.destination);
    const musicGain = context.createGain();
    musicGain.connect(masterGain);
    const effectsGain = context.createGain();
    effectsGain.connect(masterGain);
    let musicInitialized = false;
    let effectsInitialized = false;

    const buffers = new Map();
    let musicSource = null;
    let playingMusicKey = null;
    let selectedMusicTrack = 'bara';
    const loadingAssets = new Map();
    const retryAfter = new Map();
    const normalizedBaseUrl = baseUrl.replace(/\/$/, '');
    let backgroundRequested = false;
    let fireNearbyRequested = false;
    let fireSource = null;

    const musicKey = () => selectedMusicTrack === 'bara' ? 'music' : `music:${selectedMusicTrack}`;
    const musicFile = () => findMusicTrack(selectedMusicTrack)?.file ?? backgroundAudioFiles.music;

    async function loadBuffer(key, fileName) {
        if (buffers.has(key)) return true;
        if (loadingAssets.has(key)) return loadingAssets.get(key);
        if ((retryAfter.get(key) ?? 0) > now()) return false;

        const markFailure = () => {
            retryAfter.set(key, now() + retryDelayMs);
            return false;
        };

        const loading = (async () => {
            const urls = [`${normalizedBaseUrl}/${fileName}`];

            for (const url of urls) {
                try {
                    const response = await fetchFile(url, { cache: 'force-cache' });
                    if (!response.ok) continue;
                    const buffer = await context.decodeAudioData(await response.arrayBuffer());
                    buffers.set(key, buffer);
                    retryAfter.delete(key);
                    startRequestedBackgroundTracks();
                    syncFireTrack();
                    return true;
                } catch {
                    // File baru yang belum tersedia memakai audio lama.
                }
            }
            return markFailure();
        })();

        loadingAssets.set(key, loading);
        try {
            return await loading;
        } finally {
            loadingAssets.delete(key);
        }
    }

    async function loadAssets() {
        const results = await Promise.all(
            [[musicKey(), musicFile()], ...Object.entries(proximityAudioFiles), ...Object.entries(audioCueFiles)]
                .map(([key, fileName]) => loadBuffer(key, fileName)),
        );
        return results.every(Boolean);
    }

    function playBuffer(key, { loop = false, volume = 1, channel = 'effects' } = {}) {
        const buffer = buffers.get(key);
        if (!buffer || context.state === 'closed') return null;

        const source = context.createBufferSource();
        const gain = context.createGain();
        source.buffer = buffer;
        source.loop = loop;
        gain.gain.value = volume;
        source.connect(gain);
        gain.connect(channel === 'music' ? musicGain : effectsGain);
        source.start();
        return source;
    }

    function startRequestedBackgroundTracks() {
        if (!backgroundRequested) return;
        const key = musicKey();
        if (playingMusicKey === key) return;
        const nextSource = playBuffer(key, { loop: true, volume: sourceVolume, channel: 'music' });
        if (!nextSource) return;
        try { musicSource?.stop(); } catch { /* Source lama mungkin sudah berhenti. */ }
        musicSource = nextSource;
        playingMusicKey = key;
    }

    function syncFireTrack() {
        if (!fireNearbyRequested) {
            if (fireSource) {
                try {
                    fireSource.stop();
                } catch {
                    // Source yang sudah berhenti tidak perlu dihentikan lagi.
                }
                fireSource = null;
            }
            return;
        }

        fireSource ??= playBuffer('fire', { loop: true, volume: sourceVolume });
    }

    return {
        preload() {
            return loadAssets();
        },
        preloadCue(name) {
            const fileName = getAudioFileName(name);
            if (!fileName) return false;
            return loadBuffer(name, fileName);
        },
        async resume() {
            if (context.state !== 'running') await context.resume();
        },
        isRunning() {
            return context.state === 'running';
        },
        startBackground() {
            backgroundRequested = true;
            startRequestedBackgroundTracks();
        },
        setMusicTrack(id) {
            if (!findMusicTrack(id)) return;
            selectedMusicTrack = id;
            startRequestedBackgroundTracks();
            if (backgroundRequested && playingMusicKey !== musicKey()) {
                void loadBuffer(musicKey(), musicFile());
            }
        },
        setFireNearby(nearby) {
            fireNearbyRequested = Boolean(nearby);
            syncFireTrack();
        },
        setMusicMuted(muted) {
            if (!musicInitialized) {
                musicGain.gain.value = muted ? 0 : 1;
                musicInitialized = true;
            } else {
                musicGain.gain.setTargetAtTime(muted ? 0 : 1, context.currentTime, 0.025);
            }
        },
        setEffectsMuted(muted) {
            if (!effectsInitialized) {
                effectsGain.gain.value = muted ? 0 : 1;
                effectsInitialized = true;
            } else {
                effectsGain.gain.setTargetAtTime(muted ? 0 : 1, context.currentTime, 0.025);
            }
        },
        playCue(name) {
            return Boolean(playBuffer(name, { volume: audioCueVolumes[name] ?? sourceVolume }));
        },
        destroy() {
            try { musicSource?.stop(); } catch { /* Source lama mungkin sudah berhenti. */ }
            if (fireSource) {
                try {
                    fireSource.stop();
                } catch {
                    // Source yang sudah berhenti tidak perlu dihentikan lagi.
                }
            }
            void context.close();
        },
    };
}

export class GameAudio {
    constructor({ storage = getAudioStorage(), engineFactory = createWebAudioEngine } = {}) {
        this.storage = storage;
        this.engineFactory = engineFactory;
        this.engine = null;
        this.unlocked = false;
        this.unlockPromise = null;
        this.musicMuted = readAudioPreference(storage, musicMutedKey);
        this.musicTrack = readMusicTrack(storage, 'bara');
        this.effectsMuted = readAudioPreference(storage, effectsMutedKey);
        this.fireNearby = false;
    }

    isMusicMuted() {
        return this.musicMuted;
    }

    getMusicTrack() {
        return this.musicTrack;
    }

    isEffectsMuted() {
        return this.effectsMuted;
    }

    async preload() {
        if (!this.unlocked) return false;

        try {
            this.engine ??= this.engineFactory();
            if (!this.engine) return false;
            if (!this.engine.preload) return true;
            await this.engine.preload();
            return true;
        } catch {
            return false;
        }
    }

    async prepareCue(name) {
        if (!audioCueSet.has(name) || this.effectsMuted) return false;
        if (!await this.unlock()) return false;

        try {
            if (!this.engine?.preloadCue) return true;
            return await this.engine.preloadCue(name);
        } catch {
            return false;
        }
    }

    async unlock() {
        const engineIsRunning = this.engine?.isRunning?.() ?? true;
        if (this.unlocked && engineIsRunning) return true;
        if (this.unlockPromise) return this.unlockPromise;

        this.unlockPromise = this.resumeEngine();
        try {
            return await this.unlockPromise;
        } finally {
            this.unlockPromise = null;
        }
    }

    async resumeEngine() {
        try {
            this.engine ??= this.engineFactory();
            if (!this.engine) return false;

            await this.engine.resume();
            if (!this.unlocked) {
                this.engine.setMusicMuted(this.musicMuted);
                this.engine.setEffectsMuted(this.effectsMuted);
                this.engine.setMusicTrack?.(this.musicTrack);
                this.engine.startBackground();
                this.engine.setFireNearby?.(this.fireNearby);
                this.unlocked = true;
                void this.preload();
            }

            return true;
        } catch {
            return false;
        }
    }

    play(name) {
        if (!audioCueSet.has(name) || this.effectsMuted) return false;

        const engineIsRunning = this.engine?.isRunning?.() ?? true;
        if (!this.unlocked || !engineIsRunning) {
            void this.unlock();
            return false;
        }

        return this.playOnEngine(name);
    }

    playOnEngine(name) {
        try {
            return this.engine.playCue(name) !== false;
        } catch {
            return false;
        }
    }

    setFireNearby(nearby) {
        this.fireNearby = Boolean(nearby);
        try {
            this.engine?.setFireNearby?.(this.fireNearby);
        } catch {
            // Kegagalan ambience tidak boleh menghentikan permainan.
        }
        return this.fireNearby;
    }

    setMusicMuted(muted) {
        this.musicMuted = Boolean(muted);
        saveAudioPreference(this.storage, musicMutedKey, this.musicMuted);
        try {
            this.engine?.setMusicMuted(this.musicMuted);
        } catch {
            // AudioContext dapat berhenti ketika tab ditutup atau perangkat berubah.
        }
        return this.musicMuted;
    }

    setMusicTrack(id) {
        if (!saveMusicTrack(this.storage, id)) return this.musicTrack;
        this.musicTrack = id;
        this.engine?.setMusicTrack?.(id);
        return id;
    }

    setEffectsMuted(muted) {
        this.effectsMuted = Boolean(muted);
        saveAudioPreference(this.storage, effectsMutedKey, this.effectsMuted);
        try {
            this.engine?.setEffectsMuted(this.effectsMuted);
        } catch {
            // AudioContext dapat berhenti ketika tab ditutup atau perangkat berubah.
        }
        return this.effectsMuted;
    }

    toggleMusicMuted() {
        return this.setMusicMuted(!this.musicMuted);
    }

    toggleEffectsMuted() {
        return this.setEffectsMuted(!this.effectsMuted);
    }
}

export const gameAudio = new GameAudio();

// Kontrol halaman menggunakan preferensi dan engine yang sama dengan cerita pembuka.
export function initGameAudioControls(musicButton, effectsButton) {
    const musicPanel = document.getElementById('game-music-panel');
    const muteButton = document.getElementById('game-music-mute');
    function renderButtons() {
        for (const [button, channel, muted] of [
            [musicButton, 'music', gameAudio.isMusicMuted()],
            [effectsButton, 'effects', gameAudio.isEffectsMuted()],
        ]) {
            const presentation = getAudioButtonPresentation(channel, muted);
            button.querySelector('.hint-button__icon').textContent = presentation.icon;
            button.querySelector('.hint-button__label').textContent = presentation.label;
            button.setAttribute('aria-label', channel === 'music' && musicPanel ? 'Pilih lagu dan atur musik game' : presentation.ariaLabel);
            button.setAttribute('aria-pressed', String(presentation.pressed));
            button.classList.toggle('is-muted', muted);
        }
        if (musicPanel) {
            musicPanel.querySelectorAll('[data-game-music-track]').forEach(option => {
                option.setAttribute('aria-pressed', String(option.dataset.gameMusicTrack === gameAudio.getMusicTrack()));
            });
            muteButton.textContent = gameAudio.isMusicMuted() ? 'Nyalakan musik' : 'Matikan musik';
            muteButton.setAttribute('aria-pressed', String(gameAudio.isMusicMuted()));
        }
    }

    musicButton.addEventListener('click', () => {
        gameAudio.play('uiClick');
        if (musicPanel) {
            musicPanel.hidden = !musicPanel.hidden;
            musicButton.setAttribute('aria-expanded', String(!musicPanel.hidden));
        } else {
            const muted = gameAudio.toggleMusicMuted();
            if (!muted) void gameAudio.unlock();
        }
        renderButtons();
    });
    musicPanel?.querySelectorAll('[data-game-music-track]').forEach(option => {
        option.addEventListener('click', () => {
            gameAudio.setMusicTrack(option.dataset.gameMusicTrack);
            gameAudio.setMusicMuted(false);
            void gameAudio.unlock();
            renderButtons();
        });
    });
    muteButton?.addEventListener('click', () => {
        const muted = gameAudio.toggleMusicMuted();
        if (!muted) void gameAudio.unlock();
        renderButtons();
    });
    effectsButton.addEventListener('click', () => {
        if (!gameAudio.isEffectsMuted()) gameAudio.play('uiClick');
        const muted = gameAudio.toggleEffectsMuted();
        renderButtons();
        if (!muted) {
            void gameAudio.unlock().then((ready) => {
                if (ready) gameAudio.play('uiClick');
            });
        }
    });
    const resumeAudio = event => {
        if (musicButton.contains(event.target) || effectsButton.contains(event.target)) return;
        if (!gameAudio.isMusicMuted() || !gameAudio.isEffectsMuted()) void gameAudio.unlock();
    };
    window.addEventListener('pointerdown', resumeAudio);
    window.addEventListener('keydown', resumeAudio);
    renderButtons();
}
