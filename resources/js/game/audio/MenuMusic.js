import {
    getAudioStorage,
    musicMutedKey,
    readAudioPreference,
    saveAudioPreference,
} from './AudioPreferences.js';
import { findMusicTrack, musicTracks, readMusicTrack, saveMusicTrack } from './MusicTracks.js';

export class MenuMusic {
    constructor({ button, source, storage = getAudioStorage(), createAudio = url => new Audio(url) }) {
        this.button = button;
        this.storage = storage;
        this.muted = readAudioPreference(storage, musicMutedKey);
        this.createAudio = createAudio;
        this.source = source;
        this.trackId = readMusicTrack(storage);
        this.audio = createAudio(this.trackUrl(this.trackId));
        this.audio.loop = true;
        this.audio.volume = 0.5;
        this.audio.preload = 'auto';
        this.audio.autoplay = !this.muted;
        this.playing = false;
        this.starting = null;
        this.playRequest = 0;
        this.render();
    }

    trackUrl(id) {
        return this.source.replace(/[^/]+$/, findMusicTrack(id)?.file ?? musicTracks[0].file);
    }

    selectTrack(id) {
        if (!saveMusicTrack(this.storage, id)) return;
        if (id !== this.trackId) {
            this.playRequest += 1;
            this.audio.pause();
            this.trackId = id;
            this.audio = this.createAudio(this.trackUrl(id));
            this.audio.loop = true;
            this.audio.volume = 0.5;
            this.audio.preload = 'auto';
            this.playing = false;
            this.starting = null;
        }
        this.muted = false;
        saveAudioPreference(this.storage, musicMutedKey, false);
        this.render();
        void this.start();
    }

    render() {
        const label = this.muted ? 'Musik Mati' : this.playing ? 'Musik Hidup' : 'Putar Musik';
        this.button.querySelector('[data-menu-music-label]').textContent = label;
        this.button.setAttribute('aria-label', 'Pilih lagu dan atur musik menu');
        this.button.setAttribute('aria-pressed', String(this.playing));
        this.button.classList.toggle('is-playing', this.playing);
        this.button.classList.toggle('is-muted', this.muted);
    }

    async start() {
        if (this.muted || this.playing) return false;
        if (this.starting) return this.starting;
        const request = ++this.playRequest;
        const audio = this.audio;
        this.starting = (async () => {
            try {
                await audio.play();
                if (request !== this.playRequest || this.muted) {
                    audio.pause();
                    return false;
                }
                this.playing = true;
                this.render();
                return true;
            } catch {
                if (request === this.playRequest) {
                    this.playing = false;
                    this.render();
                }
                return false;
            } finally {
                if (request === this.playRequest) this.starting = null;
            }
        })();
        return this.starting;
    }

    toggle() {
        if (this.playing || this.starting) {
            this.muted = true;
            this.playRequest += 1;
            this.audio.pause();
            this.playing = false;
            saveAudioPreference(this.storage, musicMutedKey, true);
            this.render();
            return;
        }
        this.muted = false;
        saveAudioPreference(this.storage, musicMutedKey, false);
        this.render();
        void this.start();
    }

    pause() {
        this.playRequest += 1;
        this.audio.pause();
        this.playing = false;
        this.render();
    }
}

export function initMenuMusic(button) {
    if (!button) return null;
    const music = new MenuMusic({ button, source: button.dataset.musicUrl });
    const panel = document.querySelector('[data-menu-music-panel]');
    if (panel) {
        const closePanel = () => {
            panel.hidden = true;
            button.setAttribute('aria-expanded', 'false');
        };
        const syncPanel = () => {
            panel.querySelectorAll('[data-music-track]').forEach(option => {
                option.setAttribute('aria-pressed', String(option.dataset.musicTrack === music.trackId));
            });
            const muteButton = panel.querySelector('[data-music-mute]');
            muteButton.textContent = music.muted ? 'Nyalakan musik' : 'Matikan musik';
            muteButton.setAttribute('aria-pressed', String(music.muted));
        };
        button.addEventListener('click', () => {
            panel.hidden = !panel.hidden;
            button.setAttribute('aria-expanded', String(!panel.hidden));
            syncPanel();
            if (!panel.hidden) void music.start();
        });
        panel.querySelectorAll('[data-music-track]').forEach(option => {
            option.addEventListener('click', () => {
                music.selectTrack(option.dataset.musicTrack);
                syncPanel();
                closePanel();
            });
        });
        panel.querySelector('[data-music-mute]').addEventListener('click', () => {
            music.toggle();
            syncPanel();
        });
        document.addEventListener('pointerdown', event => {
            if (!button.parentElement.contains(event.target)) closePanel();
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && !panel.hidden) { closePanel(); button.focus(); }
        });
        syncPanel();
    } else {
        button.addEventListener('click', () => music.toggle());
    }
    const startAfterInteraction = event => {
        if (event.target?.closest?.('[data-menu-music-toggle]')) return;
        if (event.type === 'keydown' && !['Enter', ' ', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        void music.start();
    };
    document.addEventListener('pointerdown', startAfterInteraction);
    document.addEventListener('keydown', startAfterInteraction);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) music.pause();
        else void music.start();
    });
    window.addEventListener('pageshow', () => { void music.start(); });
    window.addEventListener('focus', () => { void music.start(); });
    window.addEventListener('pagehide', () => music.pause());
    void music.start();
    return music;
}
