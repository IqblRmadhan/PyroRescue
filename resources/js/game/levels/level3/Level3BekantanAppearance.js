export function getBekantanHomeAppearance(animal) {
    return {
        x: animal.x,
        y: animal.y,
        size: animal.size,
        flipX: Boolean(animal.flipX),
    };
}

export function getBekantanRescuedAppearance(animal) {
    const rescued = animal.rescued ?? {};
    return {
        x: rescued.x ?? animal.x,
        y: rescued.y ?? animal.y,
        size: rescued.size ?? animal.size,
        flipX: Boolean(rescued.flipX ?? animal.flipX),
    };
}
