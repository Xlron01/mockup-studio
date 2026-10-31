/**
 * InteractionContext.js
 * A container holding references to all services needed by Interaction States.
 */
export class InteractionContext {
    constructor(dependencies) {
        this.viewport = dependencies.viewport;
        this.selection = dependencies.selection;
        this.sceneGraph = dependencies.sceneGraph;
        this.toolManager = dependencies.toolManager; // Future Phase
        this.history = dependencies.history;
        this.eventBus = dependencies.eventBus;
        this.evaluationEngine = dependencies.evaluationEngine;
        this.cursorManager = dependencies.cursorManager; // Future or simple wrapper
    }

    setCursor(cursorStyle) {
        if (this.cursorManager) {
            this.cursorManager.setCursor(cursorStyle);
        } else {
            // Fallback for now
            document.body.style.cursor = cursorStyle;
        }
    }
}
