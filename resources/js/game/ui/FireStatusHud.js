export function getFirePipStates(sprays = 0, requiredSprays = 0) {
    const total = Number.isFinite(requiredSprays) ? Math.max(0, Math.floor(requiredSprays)) : 0;
    const completed = Number.isFinite(sprays)
        ? Math.min(total, Math.max(0, Math.floor(sprays)))
        : 0;

    return Array.from({ length: total }, (_, index) => index >= completed);
}

export function renderFireStatus(container, sprays, requiredSprays) {
    if (!container) return;

    const pipStates = getFirePipStates(sprays, requiredSprays);
    if (container.children.length !== pipStates.length) {
        const pips = pipStates.map(() => {
            const pip = document.createElement('span');
            pip.className = 'hud-fire-status__pip';
            pip.setAttribute('aria-hidden', 'true');
            return pip;
        });
        container.replaceChildren(...pips);
    }

    pipStates.forEach((isBurning, index) => {
        container.children[index].classList.toggle('is-burning', isBurning);
        container.children[index].classList.toggle('is-extinguished', !isBurning);
    });

    const remaining = pipStates.filter(Boolean).length;
    container.hidden = pipStates.length === 0;
    container.classList.toggle('is-out', pipStates.length > 0 && remaining === 0);
    container.setAttribute('aria-label', remaining === 0
        ? 'Api sudah padam.'
        : `Api membutuhkan ${remaining} semprotan lagi.`);
}
