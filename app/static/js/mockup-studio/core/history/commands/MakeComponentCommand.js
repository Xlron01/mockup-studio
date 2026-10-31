import { Command } from '../Command.js';

/**
 * MakeComponentCommand.js
 * Phase 14: Converts a Layer into a Master Component (or undoes it).
 */
export class MakeComponentCommand extends Command {
    constructor(layer, componentManager) {
        super();
        this.layer = layer;
        this.componentManager = componentManager;
        this.wasComponent = layer.isComponent;
    }

    execute() {
        this.componentManager.makeComponent(this.layer);
    }

    undo() {
        this.componentManager.unmakeComponent(this.layer);
    }
}
