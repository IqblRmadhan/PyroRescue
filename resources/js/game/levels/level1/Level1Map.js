import {
    addWalkableRectangle,
    isTileInSet,
    STANDARD_MAP_SIZE,
} from '../../world/MapGrid.js';

// Peta Level 1 berhenti setelah jalur dari Pos 2 menuju petak FINISH.
const { columns, rows } = STANDARD_MAP_SIZE;

// Collision tetap berupa grid sederhana, walaupun visual map memakai satu PNG.
// Setiap garis di bawah mengikuti pusat petak jalan coklat pada map baru 40 x 30.
const walkableTiles = new Set();

function addHorizontalRoad(row, startColumn, endColumn) {
    addWalkableRectangle(walkableTiles, startColumn, row, endColumn, row);
}

function addVerticalRoad(column, startRow, endRow) {
    addWalkableRectangle(walkableTiles, column, startRow, column, endRow);
}

// Jalan dari pompa menuju Pos 1 dan jembatan tengah.
addHorizontalRoad(18, 6, 14);
addVerticalRoad(14, 18, 20);
addHorizontalRoad(20, 14, 20);
addVerticalRoad(20, 11, 20);

// Jalan setelah Pos 2 berakhir di petak FINISH.
addHorizontalRoad(11, 20, 39);

// Cabang kiri bawah sampai ujung jalan dekat kendaraan pemadam.
addVerticalRoad(6, 18, 24);
addHorizontalRoad(24, 4, 6);
addVerticalRoad(4, 24, 27);

const terrain = Array.from({ length: rows }, (_, row) => (
    Array.from({ length: columns }, (_, column) => (
        walkableTiles.has(`${column},${row}`) ? 'p' : 'g'
    )).join('')
));

export const level1Map = {
    ...STANDARD_MAP_SIZE,
    terrain,
    start: { column: 4, row: 27, direction: 'north' },
    pump: { column: 7, row: 24 },
    pumpDirection: 'right',
    waterAction: { column: 6, row: 24 },
    post1Action: { column: 17, row: 20 },
    post1Npc: { column: 17, row: 19 },
    post1Sign: { x: 700, y: 635 },
    post2Action: { column: 24, row: 11 },
    post2Npc: { column: 25, row: 10 },
    post2NpcOffsetY: 20,
    post2Sign: { x: 920, y: 280 },
    finish: { column: 39, row: 11 },
};

export function getLevel1ActionTiles(map) {
    return {
        1: map.waterAction,
        2: map.post1Action,
        3: map.post2Action,
    };
}

export function getLevel1GridStyle() {
    return { width: 1.5, color: 0x17382d, alpha: 0.3 };
}

export function getTerrain(column, row) {
    return level1Map.terrain[row]?.[column] ?? '~';
}

export function isWalkable(column, row) {
    return isTileInSet(walkableTiles, column, row);
}

export { isSameTile as isOnTile, tileToWorld, worldToTile } from '../../world/MapGrid.js';
