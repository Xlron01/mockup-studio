import { Command } from '../Command.js';

/**
 * AddPrototypeLinkCommand.js
 * Phase 15: Adds a PrototypeLink to a layer.
 */
export class AddPrototypeLinkCommand extends Command {
    constructor(layer, link) {
        super();
        this.layer = layer;
        this.link = link;
    }

    execute() {
        if (!this.layer.prototypeLinks) {
            this.layer.prototypeLinks = [];
        }
        this.layer.prototypeLinks.push(this.link);
    }

    undo() {
        const idx = this.layer.prototypeLinks.indexOf(this.link);
        if (idx !== -1) {
            this.layer.prototypeLinks.splice(idx, 1);
        }
    }
}
