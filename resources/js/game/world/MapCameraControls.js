export const MAP_CAMERA_ZOOM = 1.15;
export const MAP_CAMERA_FOLLOW_LERP = 0.09;
export const MAP_CAMERA_MOBILE_ZOOM = 0.75;
export const MAP_CAMERA_MIN_ZOOM = 0.45;

export function getMinimumMapZoom(viewWidth, viewHeight, mapWidth, mapHeight) {
    return Math.max(MAP_CAMERA_MIN_ZOOM, viewWidth / mapWidth, viewHeight / mapHeight);
}

export function getDefaultMapZoom(viewWidth) {
    return viewWidth <= 600 ? MAP_CAMERA_MOBILE_ZOOM : MAP_CAMERA_ZOOM;
}

export function clampMapZoom(zoom, viewWidth, viewHeight, mapWidth, mapHeight) {
    const minimum = getMinimumMapZoom(viewWidth, viewHeight, mapWidth, mapHeight);
    return Math.max(minimum, Math.min(Math.max(2.5, minimum), zoom));
}

export function isMapPanGesture(event = {}) {
    return event.button === 0 && (event.isPrimary || event.pointerType === 'touch')
        && !event.ctrlKey && !event.metaKey;
}

export function followMapPlayer(scene, position = null) {
    const camera = scene.cameras.main;
    camera.startFollow(scene.player, true, MAP_CAMERA_FOLLOW_LERP, MAP_CAMERA_FOLLOW_LERP);
    if (position) camera.centerOn(position.x, position.y);
    return camera;
}

export function configureMapCamera(scene, map) {
    const camera = scene.cameras.main;
    const zoom = getDefaultMapZoom(camera.width);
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
export function stabilizeMapCamera(scene, map = scene.map) {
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
    camera.setZoom(getDefaultMapZoom(camera.width));
    camera.setRoundPixels(true);
    followMapPlayer(scene, { x: scene.player.x, y: scene.player.y });

    return camera;
}

// Gesture hanya ditangani di canvas agar scroll pada editor tetap normal.
export function enableMapCameraControls(scene, map) {
    const camera = scene.cameras.main;
    const canvas = scene.game.canvas;
    let drag = null;
    let pinch = null;
    const pointers = new Map();
    let userChangedZoom = false;

    function limitZoom(zoom) {
        return clampMapZoom(zoom, camera.width, camera.height, map.width, map.height);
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

    function zoomAtPoint(zoom, clientX, clientY) {
        if (scene.missionCameraActive) return;
        const bounds = canvas.getBoundingClientRect();
        const scaleX = scene.scale.width / bounds.width;
        const scaleY = scene.scale.height / bounds.height;
        const x = (clientX - bounds.left) * scaleX - camera.x - camera.width / 2;
        const y = (clientY - bounds.top) * scaleY - camera.y - camera.height / 2;
        const previousZoom = camera.zoom;
        const nextZoom = limitZoom(zoom);

        if (nextZoom === previousZoom) return;
        camera.stopFollow();
        camera.setZoom(nextZoom);
        camera.setScroll(
            camera.scrollX + x * (1 / previousZoom - 1 / nextZoom),
            camera.scrollY + y * (1 / previousZoom - 1 / nextZoom),
        );
        userChangedZoom = true;
        updateBounds();
    }

    function getPinchState() {
        const [first, second] = [...pointers.values()];
        if (!first || !second) return null;
        return {
            distance: Math.hypot(first.x - second.x, first.y - second.y),
            centerX: (first.x + second.x) / 2,
            centerY: (first.y + second.y) / 2,
            zoom: camera.zoom,
        };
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
            zoomAtPoint(camera.zoom * Math.exp(-event.deltaY * unit * 0.01), event.clientX, event.clientY);
            return;
        }

        pan(event.deltaX * unit * scaleX, event.deltaY * unit * scaleY);
    }

    function onPointerDown(event) {
        if (scene.missionCameraActive) return;
        if (!isMapPanGesture(event)) return;
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        canvas.setPointerCapture(event.pointerId);
        if (pointers.size >= 2) {
            drag = null;
            pinch = getPinchState();
            return;
        }
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
        if (event.pointerType !== 'touch') canvas.style.cursor = 'grabbing';
    }

    function onPointerMove(event) {
        if (scene.missionCameraActive) return;
        if (!pointers.has(event.pointerId)) return;
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (pointers.size >= 2) {
            const currentPinch = getPinchState();
            if (!pinch || !currentPinch || pinch.distance === 0) {
                pinch = currentPinch;
                return;
            }
            const nextZoom = pinch.zoom * currentPinch.distance / pinch.distance;
            zoomAtPoint(nextZoom, currentPinch.centerX, currentPinch.centerY);
            pinch = { ...currentPinch, zoom: camera.zoom };
            return;
        }
        if (!drag || drag.id !== event.pointerId) return;
        const bounds = canvas.getBoundingClientRect();
        pan(
            (drag.x - event.clientX) * scene.scale.width / bounds.width,
            (drag.y - event.clientY) * scene.scale.height / bounds.height,
        );
        drag.x = event.clientX;
        drag.y = event.clientY;
    }

    function stopDrag(event) {
        if (event?.pointerId !== undefined) {
            pointers.delete(event.pointerId);
            if (canvas.hasPointerCapture(event.pointerId)) {
                canvas.releasePointerCapture(event.pointerId);
            }
        }
        pinch = pointers.size >= 2 ? getPinchState() : null;
        if (pointers.size === 1) {
            const [id, point] = [...pointers.entries()][0];
            drag = { id, ...point };
        } else {
            drag = null;
        }
        if (event?.pointerType !== 'touch') canvas.style.cursor = 'grab';
    }

    function onResize() {
        const zoom = userChangedZoom ? camera.zoom : getDefaultMapZoom(camera.width);
        camera.setZoom(limitZoom(zoom));
        updateBounds();
    }

    canvas.style.cursor = 'grab';
    canvas.style.touchAction = 'none';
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
        pointers.clear();
        canvas.style.cursor = '';
        canvas.style.touchAction = '';
        canvas.removeEventListener('wheel', onWheel);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', stopDrag);
        canvas.removeEventListener('pointercancel', stopDrag);
        canvas.removeEventListener('lostpointercapture', stopDrag);
        scene.scale.off('resize', onResize);
    });
}
