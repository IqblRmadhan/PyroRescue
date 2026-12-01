export const musicTrackKey = 'pyrorescue.musicTrack';

export const musicTracks = Object.freeze([
    { id: 'rimba', title: 'Jelajah Rimba', mood: 'Petualangan hutan', file: 'menu-action-loop.wav' },
    { id: 'bara', title: 'Siaga Bara', mood: 'Aksi penyelamatan', file: 'music-loop.wav' },
    { id: 'kanopi', title: 'Lari di Kanopi', mood: 'Ritme hutan cepat', file: 'forest-action-loop.wav' },
]);

export function findMusicTrack(id) {
    return musicTracks.find(track => track.id === id) ?? null;
}

export function readMusicTrack(storage, fallback = 'rimba') {
    try {
        return findMusicTrack(storage?.getItem(musicTrackKey))?.id ?? fallback;
    } catch {
        return fallback;
    }
}

export function saveMusicTrack(storage, id) {
    if (!findMusicTrack(id)) return false;
    try {
        storage?.setItem(musicTrackKey, id);
    } catch {
        // Pilihan tetap berlaku pada halaman ini bila penyimpanan browser ditolak.
    }
    return true;
}
