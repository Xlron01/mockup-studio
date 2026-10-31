/**
 * LayerTreeController.js
 * Orchestrates the Layer Tree: listens to events, debounces re-renders,
 * and delegates DOM building to LayerTreeRenderer and dragging to LayerTreeDragController.
 */
import { LayerTreeRenderer } from './LayerTreeRenderer.js';
import { LayerTreeDragController } from './LayerTreeDragController.js';
import { RenameLayerCommand } from '../../core/commands/RenameLayerCommand.js';

export class LayerTreeController {
    constructor(eventBus, appContext) {
        this.eventBus = eventBus;
        this.appContext = appContext;

        this.listEl = document.getElementById('layerList');
        if (!this.listEl) {
            console.error('LayerTreeController: #layerList not found.');
            return;
        }

        this.selectedIds = new Set();
        this.expandedIds = new Set();
        this._renderTimer = null;

        this.renderer = new LayerTreeRenderer(this.listEl, {
            onSelect: (id) => this._handleSelect(id),
            onToggleExpand: (id) => this._handleToggleExpand(id),
            onToggleVisibility: (id) => this._handleToggleVisibility(id),
            onToggleLock: (id) => this._handleToggleLock(id),
            onStartRename: (id, nameSpan) => this._handleStartRename(id, nameSpan),
            onStartDrag: (e, id) => this.dragController.startDrag(e, id),
        });

        this.dragController = new LayerTreeDragController(appContext, this.listEl);

        this.bindEvents();
        this._scheduleRender(); // Initial render
    }

    bindEvents() {
        // Debounced re-render on SceneGraph structural changes
        this.eventBus.on('scenegraph:changed', () => {
            clearTimeout(this._renderTimer);
            this._renderTimer = setTimeout(() => this.renderFullTree(), 16); // 1 frame
        });

        // Sync selection highlight when selection changes from Canvas
        this.eventBus.on('selection:changed', (ids) => {
            this.selectedIds = new Set(ids);
            this.renderFullTree(); // Selection changes are immediate, no debounce needed
        });
    }

    _scheduleRender() {
        clearTimeout(this._renderTimer);
        this._renderTimer = setTimeout(() => this.renderFullTree(), 16);
    }

    renderFullTree() {
        const page = this.appContext.sceneGraph.getActivePage();
        const rootLayers = page ? (page.children || []) : [];
        this.renderer.renderTree(rootLayers, this.selectedIds, this.expandedIds);
    }

    _handleSelect(layerId) {
        // Toggle selection with Shift/Ctrl would be handled here in future
        this.selectedIds = new Set([layerId]);
        this.eventBus.emit('selection:changed', [layerId]);
    }

    _handleToggleExpand(layerId) {
        if (this.expandedIds.has(layerId)) {
            this.expandedIds.delete(layerId);
        } else {
            this.expandedIds.add(layerId);
        }
        this.renderFullTree();
    }

    _handleToggleVisibility(layerId) {
        const layer = this.appContext.sceneGraph.findById(layerId);
        if (layer) {
            layer.visible = layer.visible === false ? true : false;
            layer.markRenderDirty();
            this.renderFullTree();
            this.eventBus.emit('scenegraph:changed');
        }
    }

    _handleToggleLock(layerId) {
        const layer = this.appContext.sceneGraph.findById(layerId);
        if (layer) {
            layer.locked = !layer.locked;
            this.renderFullTree();
        }
    }

    _handleStartRename(layerId, nameSpan) {
        const layer = this.appContext.sceneGraph.findById(layerId);
        if (!layer) return;

        // Replace name span with an inline input
        const input = document.createElement('input');
        input.type = 'text';
        input.value = layer.name || '';
        input.className = 'layer-name-input';
        input.style.flex = '1';
        input.style.background = 'var(--surface-3)';
        input.style.border = '1px solid var(--accent-on-dark)';
        input.style.borderRadius = '3px';
        input.style.color = 'var(--ink-1)';
        input.style.fontSize = '11px';
        input.style.padding = '1px 4px';

        nameSpan.parentNode.replaceChild(input, nameSpan);
        input.focus();
        input.select();

        const commit = () => {
            const newName = input.value.trim() || layer.name;
            if (newName !== layer.name) {
                const cmd = new RenameLayerCommand(this.appContext.sceneGraph, layerId, newName);
                this.appContext.commandManager.execute(cmd);
            }
            this._scheduleRender(); // Re-render to restore the span
        };

        input.addEventListener('blur', commit);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') input.blur();
            if (e.key === 'Escape') {
                input.value = layer.name; // Cancel edit
                input.blur();
            }
        });
    }
}
