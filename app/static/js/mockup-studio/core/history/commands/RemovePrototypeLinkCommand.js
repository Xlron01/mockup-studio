import { Command } from '../Command.js';

/**
 * RemovePrototypeLinkCommand.js
 * Phase 15: Removes a PrototypeLink from a layer.
 */
export class RemovePrototypeLinkCommand extends Command {
    constructor(layer, link) {
        super();
        this.layer = layer;
        this.link = link;
        this.index = -1;
    }

    execute() {
        if (!this.layer.prototypeLinks) return;
        this.index = this.layer.prototypeLinks.indexOf(this.link);
        if (this.index !== -1) {
            this.layer.prototypeLinks.splice(this.index, 1);
        }
    }

    undo() {
        if (this.index !== -1 && this.layer.prototypeLinks) {
            this.layer.prototypeLinks.splice(this.index, 0, this.link);
        }
    }
}
