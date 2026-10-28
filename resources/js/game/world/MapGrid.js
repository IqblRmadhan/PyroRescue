export const MAP_TILE_SIZE = 40;
export const STANDARD_MAP_SIZE = Object.freeze({
    tileSize: MAP_TILE_SIZE,
    columns: 40,
    rows: 30,
    width: 40 * MAP_TILE_SIZE,
    height: 30 * MAP_TILE_SIZE,
});

export function addWalkableRectangle(tiles, startColumn, startRow, endColumn, endRow) {
    for (let column = startColumn; column <= endColumn; column += 1) {
        for (let row = startRow; row <= endRow; row += 1) {
            tiles.add(`${column},${row}`);
        }
    }
}

export function isTileInSet(tiles, column, row) {
    return tiles.has(`${column},${row}`);
}

export function isSameTile(column, row, target) {
    return column === target.column && row === target.row;
}

export function tileToWorld(column, row, tileSize = MAP_TILE_SIZE) {
    const halfTile = tileSize / 2;
    return { x: column * tileSize + halfTile, y: row * tileSize + halfTile };
}

export function worldToTile(x, y, tileSize = MAP_TILE_SIZE) {
    return { column: Math.floor(x / tileSize), row: Math.floor(y / tileSize) };
}
