export const debugStoryDisabledKey = 'pyrorescue.debugStoryDisabled';

export function readDebugStoryDisabled(storage = globalThis.localStorage) {
    try {
        return storage?.getItem(debugStoryDisabledKey) === 'true';
    } catch {
        return false;
    }
}

export function setDebugStoryDisabled(disabled, storage = globalThis.localStorage) {
    const value = Boolean(disabled);
    try {
        storage?.setItem(debugStoryDisabledKey, String(value));
    } catch {
        // Mode debug tetap dapat dipakai jika penyimpanan browser tidak tersedia.
    }
    return value;
}

export function getDebugStoryButtonPresentation(disabled) {
    return disabled
        ? { label: 'Aktifkan Cerita', pressed: true, status: 'Cerita dinonaktifkan. Refresh halaman untuk menguji tanpa cerita.' }
        : { label: 'Nonaktifkan Cerita', pressed: false, status: 'Cerita akan muncul kembali saat halaman dibuka.' };
}
