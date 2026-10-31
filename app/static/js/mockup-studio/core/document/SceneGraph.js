/**
 * SceneGraph.js
 * The core wrapper for the entire Document hierarchy.
 * Encapsulates the Project, Traversal, and provides root access.
 */
import { SceneGraphTraversal } from './SceneGraphTraversal.js';
import { HitTestingEngine } from '../geometry/HitTestingEngine.js';
import { StyleManager } from '../designsystem/StyleManager.js';
import { ComponentManager } from '../components/ComponentManager.js';

export class SceneGraph {
    constructor(projectState, eventBus = null) {
        this.projectState = projectState;
        this.eventBus = eventBus;
        
        // Phase 13: Design System Engine
        if (this.eventBus) {
            this.styleManager = new StyleManager(this.eventBus);
            this.eventBus.on('style:changed', this._onStyleChanged.bind(this));
        }

        // Phase 14: Component System
        this.componentManager = new ComponentManager(this.eventBus);
        if (this.eventBus) {
            this.eventBus.on('component:changed', this._onComponentChanged.bind(this));
        }
    }

    _onStyleChanged(style) {
        // Traversal to find all layers bound to this style
        const page = this.getActivePage();
        if (!page) return;

        const traverse = (node) => {
            if (node.boundStyles) {
                // Check if any bound property matches the changed style id
                const bindsToStyle = Object.values(node.boundStyles).includes(style.id);
                if (bindsToStyle) {
                    if (style.type === 'COLOR' || style.type === 'EFFECT') {
                        node.markRenderDirty();
                    } else if (style.type === 'TEXT') {
                        node.markTransformDirty(); // Text size changes affect bounds and layout
                    }
                }
            }
            if (node.children) {
                node.children.forEach(traverse);
            }
        };

        traverse(page);
    }

    _onComponentChanged({ masterId }) {
        // Find the master layer
        const master = this.findById(masterId);
        if (!master || !master.isComponent) return;

        const page = this.getActivePage();
        if (!page) return;

        // Tree traversal: sync all instances that point to this master
        const traverse = (node) => {
            if (node.sourceId === masterId) {
                this.componentManager.syncInstance(node, master);
            }
            if (node.children) {
                node.children.forEach(traverse);
            }
        };

        traverse(page);
    }

    /**
     * Gets the active page to act as the root for traversal and evaluation.
     */

    getActivePage() {
        const project = this.projectState.project;
        if (!project || !this.projectState.activePageId) return null;
        
        return project.pages.find(p => p.id === this.projectState.activePageId) || null;
    }

    /**
     * Wrapper for finding a layer by ID in the active page.
     */
    findById(id) {
        const page = this.getActivePage();
        if (!page) return null;
        return SceneGraphTraversal.findById(page, id);
    }

    /**
     * Wrapper for getting all visible layers in the active page.
     */
    getVisibleLayers() {
        const page = this.getActivePage();
        if (!page) return [];
        return SceneGraphTraversal.findVisibleLayers(page);
    }

    /**
     * Query point
     */
    queryPoint(worldPoint) {
        const page = this.getActivePage();
        if (!page) return [];
        const hit = HitTestingEngine.hitTestPoint(page, worldPoint);
        return hit ? [hit] : [];
    }

    /**
     * Query rect (Marquee selection)
     * For now, just returns an empty array until implemented in HitTestingEngine.
     */
    queryRect(worldRect) {
        // TODO: Implement rect hit testing.
        return [];
    }

    /**
     * Find the parent node of a layer by its ID.
     */
    findParentOf(layerId) {
        const page = this.getActivePage();
        if (!page) return null;
        return SceneGraphTraversal.findParentOf(page, layerId);
    }

    /**
     * Reorder a layer: detach from current parent and insert into targetParent at targetIndex.
     * Emits 'scenegraph:changed' implicitly — callers must trigger that via EventBus.
     */
    reorderLayer(layerId, targetParentId, targetIndex) {
        const layer = this.findById(layerId);
        if (!layer) return;

        // Remove from current parent
        const currentParent = this.findParentOf(layerId);
        if (currentParent && currentParent.children) {
            const idx = currentParent.children.indexOf(layer);
            if (idx !== -1) currentParent.children.splice(idx, 1);
        }

        // Insert into new parent
        const targetParent = this.findById(targetParentId);
        if (targetParent && targetParent.children !== undefined) {
            const clampedIndex = Math.max(0, Math.min(targetIndex, targetParent.children.length));
            targetParent.children.splice(clampedIndex, 0, layer);
        }
    }
}
