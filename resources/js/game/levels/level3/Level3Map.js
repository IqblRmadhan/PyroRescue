import { addWalkableRectangle, isTileInSet, STANDARD_MAP_SIZE } from '../../world/MapGrid.js';

// Grid 40 px mengikuti daratan dan jembatan map Level 3 (1600 x 1200).
const walkableTiles = new Set();
function road(column, row, endColumn, endRow) {
    addWalkableRectangle(walkableTiles, column, row, endColumn, endRow);
}

// Jalur masuk mengikuti jalan tanah bawah, bukan pagar di atasnya.
road(2, 18, 34, 18);

// Jalan menuju area penyelamatan terakhir mengikuti tikungan tanah.
road(17, 5, 17, 18);
road(18, 5, 20, 5);
road(20, 4, 26, 4);

// Tangga di pulau utara menggantikan jalur lurus yang memotong pepohonan.

road(19, 12, 32, 12);
road(17, 12, 19, 12);
road(24, 4, 24, 18);
road(32, 12, 32, 18);
// Jembatan selatan berada di baris 24; baris 25 menutup tanah di bawahnya.
road(14, 18, 14, 24);
road(14, 24, 23, 24);
road(23, 18, 23, 24);
export const level3Map = {
    ...STANDARD_MAP_SIZE,
    start: { column: 7, row: 18, direction: 'east' },
    evaluationStart: { column: 19, row: 5, direction: 'east' },
    // Level 3 memakai satu pompa di persimpangan tengah. Pompa dekat pos evakuasi dihapus.
    pump: { x: 898, y: 714, action: { column: 22, row: 18 }, capacity: 5 },
    evaluationPump: { x: 898, y: 714, action: { column: 22, row: 18 }, capacity: 5 },
    post: { column: 17, row: 13 },
    tower: { column: 23, row: 18 },
    crossing: { column: 24, row: 18 },
    northCrossing: { column: 24, row: 12 },
    habitat: { column: 20, row: 5 },
    finish: { column: 34, row: 18 },
    fires: {
        1: { x: 1315, y: 529, size: 170, action: { column: 32, row: 12 }, direction: 'east' },
        2: { x: 984, y: 1086, size: 170, action: { column: 22, row: 24 }, direction: 'east', flipX: true },
        4: {
            x: 755,
            y: 244,
            size: 220,
            action: { column: 20, row: 5 },
            direction: 'south',
            flipX: true,
            label: { x: 755, y: 80, placement: 'above' },
        },
    },
    bekantan: {
        1: { x: 1279, y: 481, size: 22, sheetSize: 29, flipX: true,
            rescued: { x: 630, y: 473, size: 22 } },
        2: { x: 994, y: 1026, size: 22, sheetSize: 29, flipX: true,
            rescued: { x: 735, y: 468, size: 22 } },
        4: { x: 785, y: 199, size: 22, sheetSize: 29,
            rescued: { x: 640, y: 546, size: 22 } },
    },
};

export function isLevel3Walkable(column, row) {
    return isTileInSet(walkableTiles, column, row);
}

export {
    tileToWorld as level3TileToWorld,
    worldToTile as level3WorldToTile,
} from '../../world/MapGrid.js';
