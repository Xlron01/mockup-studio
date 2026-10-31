/**
 * ProjectState.js
 * The single source of truth containing the current transient state of the editor.
 * Holds references to active selections, current tool, and the active viewport.
 */
export class ProjectState {
    constructor(project = null) {
        this.project = project;
        this.activePageId = null;
        this.activeTool = 'move';
        
        // References to transient sub-states
        this.selectionManager = null; // Injected later
        this.viewport = null;         // Injected later
    }

    setProject(project) {
        this.project = project;
        this.activePageId = project ? project.activePageId : null;
    }

    setTool(toolId) {
        this.activeTool = toolId;
    }
}
