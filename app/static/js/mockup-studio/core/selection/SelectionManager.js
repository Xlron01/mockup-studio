/**
 * SelectionManager.js
 * Tracks hovered, focused, and selected items with Figma-like rules.
 */
export class SelectionManager {
    constructor(eventBus = null) {
        this.eventBus = eventBus;
        this.selectedIds = new Set();
        this.hoveredId = null;
        this.focusedId = null;
    }

    getSelectedIds() {
        return Array.from(this.selectedIds);
    }

    isSelected(id) {
        return this.selectedIds.has(id);
    }

    select(id, multiSelect = false) {
        if (!multiSelect) {
            this.selectedIds.clear();
        }
        if (!this.selectedIds.has(id)) {
            this.selectedIds.add(id);
            this._notify();
        }
    }

    deselect(id) {
        if (this.selectedIds.has(id)) {
            this.selectedIds.delete(id);
            this._notify();
        }
    }

    toggle(id) {
        if (this.selectedIds.has(id)) {
            this.selectedIds.delete(id);
        } else {
            this.selectedIds.add(id);
        }
        this._notify();
    }

    clear() {
        if (this.selectedIds.size > 0) {
            this.selectedIds.clear();
            this._notify();
        }
    }

    setSelection(ids) {
        this.selectedIds = new Set(ids);
        this._notify();
    }

    setHovered(id) {
        if (this.hoveredId !== id) {
            this.hoveredId = id;
            if (this.eventBus) this.eventBus.emit('HOVER_CHANGED', { hoveredId: id });
        }
    }

    _notify() {
        if (this.eventBus) {
            this.eventBus.emit('SELECTION_CHANGED', {
                selectedIds: Array.from(this.selectedIds)
            });
        }
    }

    getSelectionBounds(page, SceneGraphTraversal, Vector2, Rect) {
        const selectedIds = this.getSelectedIds();
        if (selectedIds.length === 0) return null;

        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;

        for (const id of selectedIds) {
            const layer = SceneGraphTraversal.findById(page, id);
            if (layer) {
                const wm = layer.getWorldMatrix();
                const corners = [
                    new Vector2(0, 0),
                    new Vector2(layer.width, 0),
                    new Vector2(layer.width, layer.height),
                    new Vector2(0, layer.height)
                ];
                for (const corner of corners) {
                    const worldPoint = wm.transformPoint(corner);
                    minX = Math.min(minX, worldPoint.x);
                    minY = Math.min(minY, worldPoint.y);
                    maxX = Math.max(maxX, worldPoint.x);
                    maxY = Math.max(maxY, worldPoint.y);
                }
            }
        }

        if (minX === Infinity) return null;
        return new Rect(minX, minY, maxX - minX, maxY - minY);
    }
}
