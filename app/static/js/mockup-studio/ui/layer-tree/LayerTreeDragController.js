/**
 * LayerTreeDragController.js
 * Manages Drag & Drop reordering of layers via Pointer Events.
 * Completely decoupled from the InteractionManager (which manages Canvas events).
 */
import { MoveLayerCommand } from '../../core/commands/MoveLayerCommand.js';

export class LayerTreeDragController {
    constructor(appContext, container) {
        this.appContext = appContext;
        this.container = container;

        this.draggingId = null;
        this.ghost = null;

        // Bound handlers stored for cleanup
        this._onPointerMove = this._onPointerMove.bind(this);
        this._onPointerUp = this._onPointerUp.bind(this);
    }

    startDrag(pointerEvent, layerId) {
        if (this.draggingId) return;
        this.draggingId = layerId;

        // Create ghost element
        this.ghost = document.createElement('div');
        this.ghost.className = 'layer-item layer-drag-ghost';
        this.ghost.textContent = layerId;
        this.ghost.style.position = 'fixed';
        this.ghost.style.pointerEvents = 'none';
        this.ghost.style.opacity = '0.7';
        this.ghost.style.zIndex = '9999';
        this.ghost.style.background = 'var(--surface-3)';
        this.ghost.style.padding = '4px 8px';
        this.ghost.style.borderRadius = '4px';
        this.ghost.style.fontSize = '11px';
        document.body.appendChild(this.ghost);

        this._moveGhost(pointerEvent.clientX, pointerEvent.clientY);

        document.addEventListener('pointermove', this._onPointerMove);
        document.addEventListener('pointerup', this._onPointerUp);
    }

    _onPointerMove(e) {
        this._moveGhost(e.clientX, e.clientY);

        // Highlight potential drop target
        const items = this.container.querySelectorAll('.layer-item');
        items.forEach(item => item.classList.remove('drop-target'));

        const target = this._findDropTarget(e.clientY);
        if (target) {
            target.classList.add('drop-target');
        }
    }

    _onPointerUp(e) {
        document.removeEventListener('pointermove', this._onPointerMove);
        document.removeEventListener('pointerup', this._onPointerUp);

        if (this.ghost) {
            document.body.removeChild(this.ghost);
            this.ghost = null;
        }

        const target = this._findDropTarget(e.clientY);
        if (target && target.dataset.layerId !== this.draggingId) {
            const targetLayerId = target.dataset.layerId;
            const targetParent = this.appContext.sceneGraph.findParentOf(targetLayerId);
            if (targetParent) {
                const targetLayer = this.appContext.sceneGraph.findById(targetLayerId);
                const targetIndex = targetParent.children.indexOf(targetLayer);
                const cmd = new MoveLayerCommand(
                    this.appContext.sceneGraph,
                    this.draggingId,
                    targetParent.id,
                    targetIndex
                );
                this.appContext.commandManager.execute(cmd);
                this.appContext.eventBus.emit('scenegraph:changed');
            }
        }

        // Clear drop target highlights
        const items = this.container.querySelectorAll('.layer-item');
        items.forEach(item => item.classList.remove('drop-target'));

        this.draggingId = null;
    }

    _moveGhost(x, y) {
        if (this.ghost) {
            this.ghost.style.left = `${x + 12}px`;
            this.ghost.style.top = `${y - 10}px`;
        }
    }

    _findDropTarget(clientY) {
        const items = [...this.container.querySelectorAll('.layer-item')];
        for (const item of items) {
            const rect = item.getBoundingClientRect();
            if (clientY >= rect.top && clientY <= rect.bottom) {
                return item;
            }
        }
        return null;
    }
}
