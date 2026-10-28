export const MAP_CAMERA_ZOOM = 1.15;
export const MAP_CAMERA_FOLLOW_LERP = 0.09;

// Zoom terjauh masih menutup seluruh bidang canvas, dengan sedikit detail map tersisa.
export function getMinimumMapZoom(viewWidth, viewHeight, mapWidth, mapHeight) {
    return Math.max(0.82, viewWidth / mapWidth, viewHeight / mapHeight);
}

export function isMapPanGesture(event = {}) {
    return event.button === 0 && event.isPrimary
        && !event.ctrlKey && !event.metaKey;
}

export function followMapPlayer(scene, position = null) {
    const camera = scene.cameras.main;
    camera.startFollow(scene.player, true, MAP_CAMERA_FOLLOW_LERP, MAP_CAMERA_FOLLOW_LERP);
    if (position) camera.centerOn(position.x, position.y);
    return camera;
}

export function configureMapCamera(scene, map, zoom = MAP_CAMERA_ZOOM) {
    const camera = scene.cameras.main;
    camera.setBounds(0, 0, map.width, map.height);
    camera.setZoom(zoom);
    camera.setRoundPixels(true);
    followMapPlayer(scene);
    camera.centerOn(scene.player.x, scene.player.y);
    enableMapCameraControls(scene, map);
    return camera;
}

// Sinkronkan ulang kamera setelah overlay story mengubah layout halaman.
// Fungsi ini hanya dipanggil sekali saat game mulai agar zoom pilihan pemain
// tidak terus-menerus direset selama permainan.
export function stabilizeMapCamera(scene, map = scene.map, zoom = MAP_CAMERA_ZOOM) {
    const camera = scene.cameras.main;

    scene.missionCameraReturnEvent?.remove(false);
    scene.missionCameraFollowEvent?.remove(false);
    scene.missionCameraReturnEvent = null;
    scene.missionCameraFollowEvent = null;
    scene.missionCameraFocusToken = null;
    scene.missionCameraActive = false;

    camera.panEffect?.reset();
    camera.stopFollow();
    camera.setBounds(0, 0, map.width, map.height);
    camera.setZoom(zoom);
    camera.setRoundPixels(true);
    followMapPlayer(scene, { x: scene.player.x, y: scene.player.y });

    return camera;
}

// Gesture hanya ditangani di canvas agar scroll pada editor tetap normal.
export function enableMapCameraControls(scene, map) {
    const camera = scene.cameras.main;
    const canvas = scene.game.canvas;
    let drag = null;

    function limitZoom(zoom) {
        const minimum = getMinimumMapZoom(camera.width, camera.height, map.width, map.height);
        return Math.max(minimum, Math.min(Math.max(2.5, minimum), zoom));
    }

    function updateBounds() {
        camera.setBounds(0, 0, map.width, map.height);
        camera.setScroll(camera.clampX(camera.scrollX), camera.clampY(camera.scrollY));
    }

    function pan(deltaX, deltaY) {
        camera.stopFollow();
        camera.setScroll(
            camera.clampX(camera.scrollX + deltaX / camera.zoom),
            camera.clampY(camera.scrollY + deltaY / camera.zoom),
        );
    }

    function onWheel(event) {
        if (scene.missionCameraActive) {
            event.preventDefault();
            return;
        }
        event.preventDefault();
        const bounds = canvas.getBoundingClientRect();
        const scaleX = scene.scale.width / bounds.width;
        const scaleY = scene.scale.height / bounds.height;
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? bounds.height : 1;

        // Pinch touchpad dikirim browser sebagai wheel dengan ctrlKey.
        if (event.ctrlKey || event.metaKey) {
            camera.stopFollow();
            const previousZoom = camera.zoom;
            const zoom = limitZoom(previousZoom * Math.exp(-event.deltaY * unit * 0.01));
            const x = (event.clientX - bounds.left) * scaleX - camera.x - camera.width / 2;
            const y = (event.clientY - bounds.top) * scaleY - camera.y - camera.height / 2;
            camera.setZoom(zoom);
            // Pertahankan titik dunia di bawah kursor selama zoom.
            camera.setScroll(
                camera.scrollX + x * (1 / previousZoom - 1 / zoom),
                camera.scrollY + y * (1 / previousZoom - 1 / zoom),
            );
            updateBounds();
            return;
        }

        pan(event.deltaX * unit * scaleX, event.deltaY * unit * scaleY);
    }

    function onPointerDown(event) {
        if (scene.missionCameraActive) return;
        if (!isMapPanGesture(event)) return;
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
        canvas.setPointerCapture(event.pointerId);
        canvas.style.cursor = 'grabbing';
    }

    function onPointerMove(event) {
        if (scene.missionCameraActive) return;
        if (!drag || drag.id !== event.pointerId) return;
        const bounds = canvas.getBoundingClientRect();
        pan(
            (drag.x - event.clientX) * scene.scale.width / bounds.width,
            (drag.y - event.clientY) * scene.scale.height / bounds.height,
        );
        drag.x = event.clientX;
        drag.y = event.clientY;
    }

    function stopDrag() {
        const pointerId = drag?.id;
        drag = null;
        if (pointerId !== undefined && canvas.hasPointerCapture(pointerId)) {
            canvas.releasePointerCapture(pointerId);
        }
        canvas.style.cursor = 'grab';
    }

    function onResize() {
        camera.setZoom(limitZoom(camera.zoom));
        updateBounds();
    }

    canvas.style.cursor = 'grab';
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', stopDrag);
    canvas.addEventListener('pointercancel', stopDrag);
    canvas.addEventListener('lostpointercapture', stopDrag);
    scene.scale.on('resize', onResize);
    onResize();

    scene.events.once('shutdown', () => {
        stopDrag();
        canvas.style.cursor = '';
        canvas.removeEventListener('wheel', onWheel);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', stopDrag);
        canvas.removeEventListener('pointercancel', stopDrag);
        canvas.removeEventListener('lostpointercapture', stopDrag);
        scene.scale.off('resize', onResize);
    });
}
