import { addWalkableRectangle, isTileInSet, STANDARD_MAP_SIZE } from '../../world/MapGrid.js';

// Petak 40 piksel mengikuti pusat jalan pada level2-map.webp (1600 x 1200).
const walkableTiles = new Set();
function road(column, row, endColumn, endRow) {
    addWalkableRectangle(walkableTiles, column, row, endColumn, endRow);
}

road(0, 5, 17, 5);
road(17, 2, 17, 8);
road(17, 8, 19, 8);
road(17, 2, 30, 2);
road(30, 2, 30, 4);
road(30, 4, 34, 4);
road(34, 4, 34, 6);
road(34, 6, 38, 6);
road(38, 6, 38, 23);
road(26, 23, 38, 23);
road(26, 23, 26, 25);
road(24, 25, 26, 25);
road(24, 25, 24, 29);

export const level2Map = {
    ...STANDARD_MAP_SIZE,
    start: { column: 0, row: 5, direction: 'east' },
    evaluationStart: { column: 38, row: 20, direction: 'south' },
    pump: { x: 740, y: 240, action: { column: 17, row: 5 }, direction: 'right', capacity: 6 },
    evaluationPump: { x: 1480, y: 840, action: { column: 38, row: 20 }, capacity: 6 },
    finish: { column: 24, row: 29 },
    fires: {
        1: { x: 900, y: 475, size: 180, action: { column: 19, row: 8 }, direction: 'east' },
        2: {
            x: 1445, y: 240, size: 190, action: { column: 34, row: 4 },
            direction: 'north', label: { x: 1445, y: 240, placement: 'below' },
        },
        3: { x: 1470, y: 780, size: 225, action: { column: 38, row: 17 }, direction: 'west' },
        4: {
            x: 1100,
            y: 1220,
            size: 210,
            action: { column: 24, row: 27 },
            direction: 'east',
            label: { x: 1100, y: 1080, placement: 'above' },
        },
    },
};

export function getLevel2FinishVisual(map) {
    return { tile: map.finish };
}

export function getMapGridStyle(sceneKey = 'Level2Scene') {
    if (sceneKey === 'Level3Scene') {
        return { width: 2, color: 0x17382d, alpha: 0.4 };
    }
    return { width: 1.5, color: 0x17382d, alpha: 0.3 };
}

export function isLevel2Walkable(column, row) {
    return isTileInSet(walkableTiles, column, row);
}

export {
    tileToWorld as level2TileToWorld,
    worldToTile as level2WorldToTile,
} from '../../world/MapGrid.js';
