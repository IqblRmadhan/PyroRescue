export function addMapImageLayer(scene, texture, width, height, depth = 0) {
    return scene.add.image(0, 0, texture)
        .setOrigin(0)
        .setDisplaySize(width, height)
        .setDepth(depth);
}
