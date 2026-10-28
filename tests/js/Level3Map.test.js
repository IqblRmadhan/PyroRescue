import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { level3Map, isLevel3Walkable, level3WorldToTile } from '../../resources/js/game/levels/level3/Level3Map.js';
import {
    level3Assets,
    level3MapForegroundImage,
    level3MapImage,
    level3MapShadowImage,
} from '../../resources/js/game/levels/level3/Level3Assets.js';

function readWebpDimensions(image) {
    assert.equal(image.toString('ascii', 0, 4), 'RIFF');
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');

    const chunkType = image.toString('ascii', 12, 16);
    if (chunkType === 'VP8X') {
        return [image.readUIntLE(24, 3) + 1, image.readUIntLE(27, 3) + 1];
    }
    if (chunkType === 'VP8 ') {
        return [image.readUInt16LE(26) & 0x3fff, image.readUInt16LE(28) & 0x3fff];
    }

    throw new Error(`Unsupported WebP chunk: ${chunkType}`);
}

test('every Level 3 interaction and checkpoint is reachable from the start', () => {
    const visited = new Set();
    const queue = [level3Map.start];
    while (queue.length) {
        const { column, row } = queue.shift();
        const key = `${column},${row}`;
        if (visited.has(key) || !isLevel3Walkable(column, row)) continue;
        visited.add(key);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) queue.push({ column: column + dx, row: row + dy });
    }
    for (const target of [level3Map.pump.action, level3Map.evaluationPump.action, level3Map.habitat,
        ...Object.values(level3Map.fires).map(fire => fire.action), level3Map.post,
        level3Map.tower, level3Map.crossing, level3Map.northCrossing,
        level3Map.evaluationStart, level3Map.finish]) {
        assert.equal(visited.has(`${target.column},${target.row}`), true);
    }
    for (const [column, row] of [[-1, 0], [40, 18], [0, 30], [10, 10], [32, 8], [25, 22]]) {
        assert.equal(isLevel3Walkable(column, row), false, 'water is blocked');
    }
});

test('Level 3 walkable tiles follow the replacement routes marked on the map', () => {
    const replacementTiles = [
        [3, 18], [6, 18],
        [14, 24], [18, 24], [23, 24],
        [17, 5], [19, 5], [20, 4], [26, 4],
    ];
    const removedTiles = [
        [3, 17], [6, 17],
        [14, 25], [18, 25], [23, 25],
        [17, 4], [19, 4], [18, 6], [29, 6],
        [28, 3], [29, 2], [31, 1],
        [35, 18], [37, 18],
    ];

    for (const [column, row] of replacementTiles) {
        assert.equal(isLevel3Walkable(column, row), true, `replacement tile ${column},${row} is walkable`);
    }
    for (const [column, row] of removedTiles) {
        assert.equal(isLevel3Walkable(column, row), false, `removed tile ${column},${row} stays blocked`);
    }
});

test('Level 3 uses only the central pump and converts debug clicks to grid tiles', () => {
    assert.deepEqual(level3Map.pump, level3Map.evaluationPump);
    assert.deepEqual(level3Map.pump.action, { column: 22, row: 18 });
    assert.deepEqual(level3WorldToTile(899, 759), { column: 22, row: 18 });
    assert.equal(isLevel3Walkable(22, 18), true);
    assert.notDeepEqual(level3Map.pump.action, level3Map.crossing);
});

test('final rescue encounter is grouped on the upper-left brown clearing', () => {
    const fire = level3Map.fires[4];
    const bekantan = level3Map.bekantan[4];

    assert.deepEqual({ x: fire.x, y: fire.y }, { x: 755, y: 244 });
    assert.equal(fire.size, 220);
    assert.equal(fire.flipX, true);
    assert.deepEqual(fire.label, { x: 755, y: 80, placement: 'above' });
    assert.deepEqual(fire.action, { column: 20, row: 5 });
    assert.deepEqual(level3Map.habitat, fire.action);
    assert.deepEqual(level3Map.evaluationStart, { column: 19, row: 5, direction: 'east' });
    assert.equal(
        Math.abs(level3Map.evaluationStart.column - fire.action.column)
            + Math.abs(level3Map.evaluationStart.row - fire.action.row),
        1,
        'evaluation checkpoint is adjacent to the fire interaction tile',
    );
    assert.deepEqual({ x: bekantan.x, y: bekantan.y }, { x: 785, y: 199 });
    assert.equal(isLevel3Walkable(19, 5), true, 'west fallback reaches the safe checkpoint');
    assert.equal(isLevel3Walkable(20, 6), false, 'south of the habitat is not a road');
});

test('first rescue encounter uses the marked clearing without moving its interaction tile', () => {
    const fire = level3Map.fires[1];
    const bekantan = level3Map.bekantan[1];

    assert.deepEqual({ x: fire.x, y: fire.y }, { x: 1315, y: 529 });
    assert.deepEqual({ x: bekantan.x, y: bekantan.y }, { x: 1279, y: 481 });
    assert.deepEqual(fire.action, { column: 32, row: 12 });
});

test('second fire sits to the right of the road without moving its interaction tile', () => {
    const fire = level3Map.fires[2];

    assert.deepEqual({ x: fire.x, y: fire.y }, { x: 984, y: 1086 });
    assert.deepEqual(fire.action, { column: 22, row: 24 });
});

test('the low-water fallback left of the second fire stays on the road', () => {
    const fire = level3Map.fires[2].action;
    assert.equal(isLevel3Walkable(fire.column, fire.row), true);
    assert.equal(isLevel3Walkable(fire.column - 1, fire.row), true);
    assert.equal(fire.column, 22);
    assert.equal(fire.row, 24);
});

test('updated map, foreground and shadow align and all asset frames stay within their source images', () => {
    for (const file of [level3MapImage, level3MapForegroundImage, level3MapShadowImage]) {
        const webp = readFileSync(`public/assets/${file}`);
        assert.deepEqual(readWebpDimensions(webp), [1600, 1200]);
    }
    for (const asset of Object.values(level3Assets)) {
        assert.equal(existsSync(`public/assets/${asset.file}`), true, asset.file);
        const png = readFileSync(`public/assets/${asset.file}`);
        const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
        for (const [x, y, w, h] of Object.values(asset.frames)) {
            assert.ok(x >= 0 && y >= 0 && x + w <= width && y + h <= height, asset.file);
        }
    }
});
