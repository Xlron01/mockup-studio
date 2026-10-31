import { State } from '../State.js';

const DRAG_THRESHOLD_PX = 4;

export class PressingState extends State {
    onEnter(context) {
        context.setCursor('default');
        this.pressStartScreenPos = context.lastPointerDownEvent.screenPosition;
        this.pressStartWorldPos = context.lastPointerDownEvent.worldPosition;
        this.pressedLayer = context.activeLayer;
        
        // Phase 11: Check if we clicked on a resize handle
        this.pressedHandle = this._hitTestHandles(context, this.pressStartScreenPos);
    }

    _hitTestHandles(context, screenPos) {
        const selectedIds = context.selection.getSelectedIds();
        if (selectedIds.length !== 1) return null; // Handles only for single selection

        const layer = context.sceneGraph.findById(selectedIds[0]);
        if (!layer) return null;

        const matrix = layer.getWorldMatrix();
        const w = layer.width;
        const h = layer.height;

        // Same array order as HandlesRenderer
        const handles = [
            { id: 'nw', local: { x: 0, y: 0 } },
            { id: 'n',  local: { x: w/2, y: 0 } },
            { id: 'ne', local: { x: w, y: 0 } },
            { id: 'e',  local: { x: w, y: h/2 } },
            { id: 'se', local: { x: w, y: h } },
            { id: 's',  local: { x: w/2, y: h } },
            { id: 'sw', local: { x: 0, y: h } },
            { id: 'w',  local: { x: 0, y: h/2 } }
        ];

        // 6x6 pixel handle, so radius is ~3-4 pixels. Use 5px radius for better touch target.
        const HIT_RADIUS = 5;

        for (const handle of handles) {
            const world = matrix.transformPoint(handle.local);
            const hScreen = context.viewport.worldToScreen(world);
            if (screenPos.distanceTo(hScreen) <= HIT_RADIUS) {
                return handle.id;
            }
        }
        return null;
    }

    onPointerMove(context, event) {
        const delta = event.screenPosition.distanceTo(this.pressStartScreenPos);
        if (delta > DRAG_THRESHOLD_PX) {
            // If we pressed on a handle, we resize.
            if (this.pressedHandle) {
                return { transition: 'Resizing', data: { handleId: this.pressedHandle } };
            }

            // Setup for dragging
            // If the clicked layer wasn't selected, select it exclusively before dragging
            if (this.pressedLayer && !context.selection.isSelected(this.pressedLayer.id)) {
                context.selection.setSelection([this.pressedLayer.id]);
            }
            return 'moveAboveThreshold';
        }
        return null;
    }

    onPointerUp(context, event) {
        // It was a click (distance <= threshold)
        if (this.pressedLayer) {
            if (event.modifiers.shift) {
                context.selection.toggle(this.pressedLayer.id);
            } else {
                context.selection.setSelection([this.pressedLayer.id]);
            }
        }
        return 'pointerUp';
    }
}
