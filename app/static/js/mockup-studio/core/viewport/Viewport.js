/**
 * Viewport.js
 * Handles mathematical transformations between Screen space (DOM) and World space (Infinite Canvas).
 */
export class Viewport {
    constructor(eventBus = null) {
        this.zoom = 1.0;
        this.panX = 0;
        this.panY = 0;
        
        // Physical dimensions of the canvas element on the screen
        this.screenWidth = 800; 
        this.screenHeight = 600;

        this.eventBus = eventBus;
        this.isDirty = true;
    }

    clearDirty() {
        this.isDirty = false;
    }

    setScreenDimensions(width, height) {
        this.screenWidth = width;
        this.screenHeight = height;
        this._notify();
    }

    /**
     * Converts a Screen coordinate (e.g., mouse click) to World coordinate.
     */
    screenToWorld(screenX, screenY) {
        return {
            x: (screenX - this.panX) / this.zoom,
            y: (screenY - this.panY) / this.zoom
        };
    }

    /**
     * Converts a World coordinate (e.g., layer position) to Screen coordinate.
     */
    worldToScreen(worldX, worldY) {
        return {
            x: (worldX * this.zoom) + this.panX,
            y: (worldY * this.zoom) + this.panY
        };
    }

    /**
     * Zooms in/out centering on a specific point in Screen space (like the mouse cursor).
     */
    zoomAtPoint(deltaZoom, screenX, screenY) {
        const oldWorld = this.screenToWorld(screenX, screenY);
        
        // Apply zoom and clamp it
        this.zoom = this.clampZoom(this.zoom * deltaZoom);

        // Calculate new pan to keep the point under the cursor
        this.panX = screenX - (oldWorld.x * this.zoom);
        this.panY = screenY - (oldWorld.y * this.zoom);

        this._notify();
    }

    /**
     * Fits the viewport so the specified world bounds fit within the screen.
     */
    fitToScreen(worldMinX, worldMinY, worldMaxX, worldMaxY, padding = 50) {
        const worldWidth = worldMaxX - worldMinX;
        const worldHeight = worldMaxY - worldMinY;

        if (worldWidth <= 0 || worldHeight <= 0) return;

        const zoomX = (this.screenWidth - padding * 2) / worldWidth;
        const zoomY = (this.screenHeight - padding * 2) / worldHeight;
        
        this.zoom = this.clampZoom(Math.min(zoomX, zoomY));

        const centerX = worldMinX + worldWidth / 2;
        const centerY = worldMinY + worldHeight / 2;

        this.panX = (this.screenWidth / 2) - (centerX * this.zoom);
        this.panY = (this.screenHeight / 2) - (centerY * this.zoom);

        this._notify();
    }

    /**
     * Returns the bounding box of the currently visible world area.
     */
    visibleBounds() {
        const topLeft = this.screenToWorld(0, 0);
        const bottomRight = this.screenToWorld(this.screenWidth, this.screenHeight);
        return {
            minX: topLeft.x,
            minY: topLeft.y,
            maxX: bottomRight.x,
            maxY: bottomRight.y
        };
    }

    clampZoom(value) {
        return Math.max(0.01, Math.min(value, 256.0));
    }

    reset() {
        this.zoom = 1.0;
        this.panX = 0;
        this.panY = 0;
        this._notify();
    }

    _notify() {
        this.isDirty = true;
        if (this.eventBus) {
            // Using string literal to avoid circular dependency in test, but usually would use EventTypes.VIEWPORT_CHANGED
            this.eventBus.emit('VIEWPORT_CHANGED', {
                zoom: this.zoom,
                panX: this.panX,
                panY: this.panY
            });
        }
    }
}
