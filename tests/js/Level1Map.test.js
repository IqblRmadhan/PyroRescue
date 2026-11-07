import test from 'node:test';
import assert from 'node:assert/strict';
import * as Level1Map from '../../resources/js/game/levels/level1/Level1Map.js';
import {
    isOnTile,
    isWalkable,
    level1Map,
    tileToWorld,
} from '../../resources/js/game/levels/level1/Level1Map.js';

test('Level 1 map decorations exclude the finish marker', () => {
    assert.equal(typeof Level1Map.getLevel1ActionTiles, 'function');
    assert.deepEqual(Level1Map.getLevel1ActionTiles(level1Map), {
        1: level1Map.waterAction,
        2: level1Map.post1Action,
        3: level1Map.post2Action,
    });
});

test('map ends at the finish column without rescaling its 40 pixel tiles', () => {
    assert.equal(level1Map.width, 1600);
    assert.equal(level1Map.height, 1200);
    assert.equal(level1Map.tileSize, 40);
    assert.equal(level1Map.terrain.length, 30);
    assert(level1Map.terrain.every((row) => row.length === 40));
    assert.equal(isWalkable(39, 11), true);
    assert.equal(isWalkable(40, 11), false);
});

test('one grid step moves exactly 40 pixels', () => {
    const start = tileToWorld(level1Map.start.column, level1Map.start.row);
    const next = tileToWorld(level1Map.start.column + 1, level1Map.start.row);

    assert.equal(next.x - start.x, 40);
    assert.equal(next.y - start.y, 0);
});

test('Level 1 grid is slightly thicker without covering the map', () => {
    assert.deepEqual(Level1Map.getLevel1GridStyle(), {
        width: 1.5,
        color: 0x17382d,
        alpha: 0.3,
    });
});

test('player respawns on the left-bottom brown road facing north', () => {
    assert.deepEqual(level1Map.start, {
        column: 4,
        row: 27,
        direction: 'north',
    });
    assert.equal(isWalkable(level1Map.start.column, level1Map.start.row), true);
});

test('all main brown-road branches are walkable', () => {
    const roadTiles = [
        [6, 18],  // tikungan baru menuju Pos 1
        [9, 18],  // pertemuan loop kiri
        [20, 16], // jembatan tengah
        [27, 11], // jalan lurus bagian atas
        [39, 11], // FINISH setelah Pos 2
        [6, 23],  // cabang kiri bawah
        [4, 27],  // awal dekat kendaraan
    ];

    for (const [column, row] of roadTiles) {
        assert.equal(isWalkable(column, row), true, `${column},${row}`);
    }
});

test('grass and river tiles are not walkable', () => {
    const blockedTiles = [
        [0, 0],
        [12, 12],
        [16, 15],
        [25, 18],
        [30, 25],
        [22, 7],  // jalur map lama
        [27, 10], // jalur map lama
        [16, 26], // melewati ujung jalan buntu
        [34, 18], // di luar peta yang berakhir pada FINISH
        [37, 28], // cabang map lama yang sudah dipotong
        [4, 13],  // loop lama kini berupa rumput
        [9, 13],
        [4, 18],
        [10, 27], // cabang kanan bawah sudah tidak ada
        [13, 26],
    ];

    for (const [column, row] of blockedTiles) {
        assert.equal(isWalkable(column, row), false, `${column},${row}`);
    }
});

test('the extended road connects Pos 2 to the last finish tile', () => {
    for (let column = level1Map.post2Action.column; column <= level1Map.finish.column; column++) {
        assert.equal(isWalkable(column, 11), true, `${column},11`);
    }
    assert.equal(level1Map.finish.column - level1Map.post2Action.column, 15);
});

test('water pump faces right beside the lower road interaction tile', () => {
    assert.deepEqual(level1Map.pump, { column: 7, row: 24 });
    assert.deepEqual(level1Map.waterAction, { column: 6, row: 24 });
    assert.equal(level1Map.pumpDirection, 'right');
    assert.equal(isWalkable(level1Map.pump.column, level1Map.pump.row), false);
    assert.equal(isWalkable(level1Map.waterAction.column, level1Map.waterAction.row), true);
    assert.equal(isOnTile(6, 24, level1Map.waterAction), true);
    assert.equal(isOnTile(6, 23, level1Map.waterAction), false);
});

test('Pos 1 character and marker align with the lower checkpoint', () => {
    assert.deepEqual(level1Map.post1Action, { column: 17, row: 20 });
    assert.deepEqual(level1Map.post1Npc, { column: 17, row: 19 });
    assert.deepEqual(level1Map.post1Sign, { x: 700, y: 635 });
    assert.equal(isWalkable(level1Map.post1Action.column, level1Map.post1Action.row), true);
    assert.equal(isOnTile(17, 20, level1Map.post1Action), true);
    assert.equal(isWalkable(level1Map.post1Npc.column, level1Map.post1Npc.row), false);
});

test('the road from the pump to Pos 1 is fully walkable', () => {
    for (let row = level1Map.waterAction.row; row >= 18; row -= 1) {
        assert.equal(isWalkable(6, row), true, `6,${row}`);
    }

    for (let column = 6; column <= 14; column += 1) {
        assert.equal(isWalkable(column, 18), true, `${column},18`);
    }

    for (let row = 18; row <= 20; row += 1) {
        assert.equal(isWalkable(14, row), true, `14,${row}`);
    }

    for (let column = 14; column <= level1Map.post1Action.column; column += 1) {
        assert.equal(isWalkable(column, 20), true, `${column},20`);
    }
});

test('Pos 2 and the route from Pos 1 are fully walkable', () => {
    assert.deepEqual(level1Map.post2Action, { column: 24, row: 11 });
    assert.deepEqual(level1Map.post2Npc, { column: 25, row: 10 });
    assert.equal(level1Map.post2NpcOffsetY, 20);
    assert.deepEqual(level1Map.post2Sign, { x: 920, y: 280 });
    assert.equal(isWalkable(level1Map.post2Npc.column, level1Map.post2Npc.row), false);

    for (let row = 18; row <= 20; row += 1) {
        assert.equal(isWalkable(14, row), true, `14,${row}`);
    }

    for (let column = 14; column <= 20; column += 1) {
        assert.equal(isWalkable(column, 20), true, `${column},20`);
    }

    for (let row = 20; row >= 11; row -= 1) {
        assert.equal(isWalkable(20, row), true, `20,${row}`);
    }

    for (let column = 20; column <= level1Map.post2Action.column; column += 1) {
        assert.equal(isWalkable(column, level1Map.post2Action.row), true, `${column},11`);
    }
});
