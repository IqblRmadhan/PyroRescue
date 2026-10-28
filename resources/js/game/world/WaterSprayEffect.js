const clamp = (value, minimum = 0, maximum = 1) => (
    Math.max(minimum, Math.min(maximum, value))
);

const nozzleOffsets = Object.freeze({
    north: { x: 0, y: -53 },
    'north-east': { x: 27, y: -37 },
    east: { x: 30, y: -28 },
    'south-east': { x: 26, y: -16 },
    south: { x: 0, y: -4 },
    'south-west': { x: -26, y: -16 },
    west: { x: -30, y: -28 },
    'north-west': { x: -27, y: -37 },
});

const sprayDirections = Object.freeze({
    north: { x: 0, y: -1 },
    'north-east': { x: Math.SQRT1_2, y: -Math.SQRT1_2 },
    east: { x: 1, y: 0 },
    'south-east': { x: Math.SQRT1_2, y: Math.SQRT1_2 },
    south: { x: 0, y: 1 },
    'south-west': { x: -Math.SQRT1_2, y: Math.SQRT1_2 },
    west: { x: -1, y: 0 },
    'north-west': { x: -Math.SQRT1_2, y: -Math.SQRT1_2 },
});

export function getWaterSprayNozzlePosition(player, direction) {
    const offset = nozzleOffsets[direction] ?? nozzleOffsets.east;
    return { x: player.x + offset.x, y: player.y + offset.y };
}

export function getWaterSprayPoint(start, control, end, progress) {
    const t = clamp(progress);
    const remaining = 1 - t;
    return {
        x: remaining * remaining * start.x + 2 * remaining * t * control.x + t * t * end.x,
        y: remaining * remaining * start.y + 2 * remaining * t * control.y + t * t * end.y,
    };
}

export function getWaterSprayGeometry(start, end, direction = 'east') {
    const distance = Math.hypot(end.x - start.x, end.y - start.y);
    const initialDirection = sprayDirections[direction] ?? sprayDirections.east;
    const straightLength = Math.min(52, Math.max(24, distance * 0.36));
    const bend = {
        x: start.x + initialDirection.x * straightLength,
        y: start.y + initialDirection.y * straightLength,
    };
    return {
        start,
        end,
        bend,
        straightRatio: clamp(straightLength / Math.max(distance, 1), 0.24, 0.42),
        control: {
            x: bend.x + initialDirection.x * Math.min(48, distance * 0.28),
            y: bend.y + initialDirection.y * Math.min(48, distance * 0.28),
        },
    };
}

export function getWaterSprayPathPoint(geometry, progress) {
    const value = clamp(progress);
    if (value <= geometry.straightRatio) {
        const lineProgress = value / geometry.straightRatio;
        return {
            x: geometry.start.x + (geometry.bend.x - geometry.start.x) * lineProgress,
            y: geometry.start.y + (geometry.bend.y - geometry.start.y) * lineProgress,
        };
    }

    const curveProgress = (value - geometry.straightRatio) / (1 - geometry.straightRatio);
    return getWaterSprayPoint(geometry.bend, geometry.control, geometry.end, curveProgress);
}

export function getWaterSprayWindow(progress) {
    const value = clamp(progress);
    return {
        head: clamp(value / 0.32),
        tail: value < 0.76 ? 0 : clamp((value - 0.76) / 0.24),
    };
}

function drawCurvedLine(graphics, geometry, tail, head, width, color, alpha, phase = 0) {
    const steps = 18;
    graphics.lineStyle(width, color, alpha).beginPath();

    for (let index = 0; index <= steps; index += 1) {
        const progress = tail + (head - tail) * index / steps;
        const point = getWaterSprayPathPoint(geometry, progress);
        const ripple = Math.sin(progress * 30 - phase) * 0.7 * Math.sin(progress * Math.PI);
        const y = point.y + ripple;
        if (index === 0) graphics.moveTo(point.x, y);
        else graphics.lineTo(point.x, y);
    }

    graphics.strokePath();
}

function drawDroplets(graphics, geometry, tail, head, phase) {
    const span = head - tail;
    if (span <= 0.04) return;

    graphics.fillStyle(0xc8f4ff, 0.78);
    for (let index = 0; index < 7; index += 1) {
        const offset = ((phase * 0.08 + index * 0.17) % 1) * span;
        const progress = tail + offset;
        const point = getWaterSprayPathPoint(geometry, progress);
        const drift = Math.sin(index * 4.7 + phase) * 2.2 * Math.sin(progress * Math.PI);
        graphics.fillCircle(point.x, point.y + drift, index % 3 === 0 ? 1.8 : 1.25);
    }
}

function drawImpactSplash(graphics, end, progress) {
    if (progress < 0.3 || progress > 0.94) return;
    const pulse = (progress * 5) % 1;
    const alpha = (1 - pulse) * 0.72;
    const radius = 2 + pulse * 10;

    graphics.lineStyle(2, 0xbfefff, alpha);
    graphics.strokeCircle(end.x, end.y, radius);
    graphics.fillStyle(0xd9f7ff, alpha);
    graphics.fillCircle(end.x - radius * 0.7, end.y - radius * 0.45, 1.7);
    graphics.fillCircle(end.x + radius * 0.55, end.y - radius * 0.65, 1.4);
    graphics.fillCircle(end.x + radius * 0.8, end.y + radius * 0.2, 1.2);
}

export function playWaterSprayEffect(scene, start, end, {
    depth = 8,
    duration = 460,
    direction = 'east',
} = {}) {
    const geometry = getWaterSprayGeometry(start, end, direction);
    const graphics = scene.add.graphics().setDepth(depth);
    const animation = { progress: 0 };

    return new Promise((resolve) => {
        scene.tweens.add({
            targets: animation,
            progress: 1,
            duration,
            ease: 'Sine.easeInOut',
            onUpdate: () => {
                const { head, tail } = getWaterSprayWindow(animation.progress);
                const phase = animation.progress * 18;
                graphics.clear();
                drawCurvedLine(graphics, geometry, tail, head, 8, 0x2d91c2, 0.28, phase);
                drawCurvedLine(graphics, geometry, tail, head, 4.5, 0x73d9ff, 0.92, phase);
                drawCurvedLine(graphics, geometry, tail, head, 1.4, 0xe4fbff, 0.92, phase + 0.6);
                drawDroplets(graphics, geometry, tail, head, phase);
                drawImpactSplash(graphics, end, animation.progress);
            },
            onComplete: () => {
                graphics.destroy();
                resolve();
            },
        });
    });
}
