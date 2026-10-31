import { Command } from '../Command.js';

export class ChangeStyleCommand extends Command {
    constructor(styleManager, styleId, newValues) {
        super('Change Style');
        this.styleManager = styleManager;
        this.styleId = styleId;
        this.newValues = newValues;
        this.oldValues = null;
    }

    execute() {
        const style = this.styleManager.getStyle(this.styleId);
        if (style) {
            this.oldValues = {};
            for (const key in this.newValues) {
                this.oldValues[key] = style[key];
            }
            this.styleManager.updateStyle(this.styleId, this.newValues);
        }
    }

    undo() {
        if (this.oldValues) {
            this.styleManager.updateStyle(this.styleId, this.oldValues);
        }
    }
}
