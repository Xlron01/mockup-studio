/**
 * ToolManager.js
 * Manages the currently active tool.
 */
export class ToolManager {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.tools = new Map();
        this.activeToolId = null;
    }

    registerTool(tool) {
        this.tools.set(tool.id, tool);
    }

    setActiveTool(toolId, context) {
        if (!this.tools.has(toolId)) {
            console.warn(`Tool ${toolId} not found`);
            return;
        }
        
        if (this.activeToolId === toolId) return;

        const oldTool = this.getActiveTool();
        if (oldTool) {
            oldTool.deactivate(context);
        }

        this.activeToolId = toolId;
        const newTool = this.getActiveTool();
        newTool.activate(context);

        if (this.eventBus) {
            this.eventBus.emit('tool:changed', { toolId: newTool.id, cursor: newTool.cursor });
        }
    }

    getActiveTool() {
        return this.tools.get(this.activeToolId) || null;
    }
}
