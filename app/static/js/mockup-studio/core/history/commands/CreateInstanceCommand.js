import { Command } from '../Command.js';

/**
 * CreateInstanceCommand.js
 * Phase 14: Creates an Instance from a Master Component and adds it to the scene.
 * Undo removes the Instance from the scene.
 */
export class CreateInstanceCommand extends Command {
    constructor(master, sceneGraph, componentManager) {
        super();
        this.master = master;
        this.sceneGraph = sceneGraph;
        this.componentManager = componentManager;
        this.instance = null;     // Set on execute
        this.parentNode = null;   // Where to re-insert on redo
    }

    execute() {
        // Create the instance
        this.instance = this.componentManager.createInstance(this.master);

        // Add instance as sibling of master (same parent)
        const parent = this.sceneGraph.findParentOf(this.master.id);
        if (parent && parent.children !== undefined) {
            this.parentNode = parent;
            parent.children.push(this.instance);
            this.instance.parent = parent;
        } else {
            // Fallback: add to root page
            const page = this.sceneGraph.getActivePage();
            if (page) {
                this.parentNode = page;
                page.children.push(this.instance);
                this.instance.parent = page;
            }
        }
    }

    undo() {
        if (!this.instance || !this.parentNode) return;
        const idx = this.parentNode.children.indexOf(this.instance);
        if (idx !== -1) {
            this.parentNode.children.splice(idx, 1);
        }
        this.instance.parent = null;
    }

    redo() {
        if (!this.instance || !this.parentNode) return;
        this.parentNode.children.push(this.instance);
        this.instance.parent = this.parentNode;
    }
}
