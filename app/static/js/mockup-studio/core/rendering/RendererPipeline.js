import { RenderContext } from './RenderContext.js';
import { BackgroundRenderer } from './renderers/BackgroundRenderer.js';
import { GridRenderer } from './renderers/GridRenderer.js';
import { LayerRenderer } from './renderers/LayerRenderer.js';
import { SelectionRenderer } from './renderers/SelectionRenderer.js';
import { GuidesRenderer } from './renderers/GuidesRenderer.js';
import { HandlesRenderer } from './renderers/HandlesRenderer.js';

/**
 * RendererPipeline.js
 * The top-level orchestrator of the rendering process.
 */
export class RendererPipeline {
    constructor(canvas, viewport, styleResolver, sceneGraph, selection, evaluationEngine, eventBus) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { alpha: false }); // false optimizes rendering by assuming opaque background
        this.evaluationEngine = evaluationEngine;
        this.viewport = viewport;

        this.renderContext = new RenderContext(
            this.ctx,
            viewport,
            styleResolver,
            sceneGraph,
            selection
        );

        // Define pipeline order strictly
        this.pipeline = [
            new BackgroundRenderer(),
            new GridRenderer(),
            new LayerRenderer(),
            new SelectionRenderer(),
            new GuidesRenderer(),
            new HandlesRenderer()
        ];

        this.renderCount = 0;

        // ── Phase 10: subscribe to snap guide updates ──
        if (eventBus) {
            eventBus.on('guides:update', (guides) => {
                this.renderContext.activeGuides = guides || [];
                // Force a render frame so guides appear/disappear immediately
                if (evaluationEngine) evaluationEngine.scheduleUpdate();
            });
        }
    }

    /**
     * Primary render loop. Typically called by the EvaluationEngine.
     * @param {Page} activePage - the root object to start layer rendering from.
     */
    render(activePage) {
        // High-performance dirty checking.
        // We only render if either the document geometry/styles are dirty,
        // or if the viewport changed (panning/zooming).
        const renderDirty = this._checkIfRenderDirty(activePage);
        const viewportDirty = this.viewport.isDirty; // Assuming Viewport has a dirty flag we will add
        
        if (!renderDirty && !viewportDirty) {
            return; // Skip rendering frame
        }

        const width = this.canvas.width;
        const height = this.canvas.height;

        this.ctx.clearRect(0, 0, width, height);

        for (const renderer of this.pipeline) {
            // Background and Grid ignore activePage, but LayerRenderer starts from there
            if (renderer instanceof LayerRenderer) {
                // Render layers top-down recursively
                if (activePage.children) {
                    for (const child of activePage.children) {
                        renderer.render(child, this.renderContext);
                    }
                }
            } else {
                renderer.render(this.renderContext);
            }
        }
        
        // Clear global flags
        this.viewport.clearDirty();
        this._clearRenderDirty(activePage);
        
        this.renderCount++;
    }

    // Helper functions for dirty state checking (could be optimized or moved to EvaluationEngine)
    _checkIfRenderDirty(node) {
        if (!node) return false;
        
        // Treat checking node.isDirty as function due to Page vs Layer differences
        if (node.isDirty && typeof node.isDirty === 'function') {
            // Import DirtyFlags later or use a fast check. Assuming bitmask 4 for Render
            if (node.isDirty(4 /* DirtyFlags.RENDER */)) return true;
        }
        if (node.children) {
            for (const child of node.children) {
                if (this._checkIfRenderDirty(child)) return true;
            }
        }
        return false;
    }

    _clearRenderDirty(node) {
        if (!node) return;
        if (node.clearDirty && typeof node.clearDirty === 'function') {
            node.clearDirty(4 /* DirtyFlags.RENDER */);
        }
        if (node.children) {
            for (const child of node.children) {
                this._clearRenderDirty(child);
            }
        }
    }
}
