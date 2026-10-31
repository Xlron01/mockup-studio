/**
 * RenderContext.js
 * A centralized context object passed to all renderers in the pipeline.
 * Reduces parameter drilling and standardizes access to core services.
 */
export class RenderContext {
    constructor(ctx, viewport, styleResolver, sceneGraph, selection) {
        this.ctx = ctx; // The CanvasRenderingContext2D
        this.viewport = viewport;
        this.styleResolver = styleResolver;
        this.sceneGraph = sceneGraph;
        this.selection = selection;
        /** @type {Array} Smart-guide lines set by DraggingState via guides:update event */
        this.activeGuides = [];
    }
}
