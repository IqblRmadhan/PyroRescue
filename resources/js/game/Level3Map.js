// Grid 40 px mengikuti daratan dan jembatan map Level 3 (1600 x 1200).
const walkableTiles = new Set();
function road(column, row, endColumn, endRow) {
    for (let x = column; x <= endColumn; x += 1) {
        for (let y = row; y <= endRow; y += 1) walkableTiles.add(`${x},${y}`);
    }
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
// Petak aman di selatan api kedua dipakai cabang else bawah(1) ketika air kurang.
walkableTiles.add('22,25');

export const level3Map = {
    width: 1600, height: 1200, tileSize: 40, columns: 40, rows: 30,
    start: { column: 7, row: 18, direction: 'east' },
    evaluationStart: { column: 19, row: 5, direction: 'east' },
    // Level 3 memakai satu pompa di persimpangan tengah. Pompa dekat pos evakuasi dihapus.
    pump: { x: 898, y: 714, action: { column: 22, row: 18 }, capacity: 5 },
    evaluationPump: { x: 898, y: 714, action: { column: 22, row: 18 }, capacity: 5 },
    post: { column: 17, row: 13 },
    tower: { column: 23, row: 18 },
    crossing: { column: 24, row: 18 },
    northWatch: { column: 24, row: 12 },
    alternative: { column: 26, row: 12 },
    habitat: { column: 20, row: 5 },
    finish: { column: 34, row: 18 },
    fires: {
        1: { x: 1315, y: 529, size: 170, action: { column: 32, row: 12 }, direction: 'east' },
        2: { x: 984, y: 1086, size: 170, action: { column: 22, row: 24 }, direction: 'east', flipX: true },
        4: { x: 755, y: 244, size: 220, action: { column: 20, row: 5 }, direction: 'south', flipX: true },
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
    return walkableTiles.has(`${column},${row}`);
}

export function level3TileToWorld(column, row) {
    return { x: column * 40 + 20, y: row * 40 + 20 };
}

export function level3WorldToTile(x, y) {
    return { column: Math.floor(x / level3Map.tileSize), row: Math.floor(y / level3Map.tileSize) };
}
