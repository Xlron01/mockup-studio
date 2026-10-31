import { Command } from '../Command.js';

export class BindStyleCommand extends Command {
    constructor(layer, prop, styleId) {
        super(styleId ? 'Bind Style' : 'Unbind Style');
        this.layer = layer;
        this.prop = prop;
        this.newStyleId = styleId;
        this.oldStyleId = layer.boundStyles ? layer.boundStyles[prop] : null;
    }

    execute() {
        if (!this.layer.boundStyles) {
            this.layer.boundStyles = {};
        }
        
        if (this.newStyleId) {
            this.layer.boundStyles[this.prop] = this.newStyleId;
        } else {
            delete this.layer.boundStyles[this.prop];
        }
        this._markDirty();
    }

    undo() {
        if (this.oldStyleId) {
            this.layer.boundStyles[this.prop] = this.oldStyleId;
        } else {
            delete this.layer.boundStyles[this.prop];
        }
        this._markDirty();
    }

    _markDirty() {
        // Just mark both Render and Transform (in case it's text size) dirty
        // A more precise engine would know if it's a COLOR vs TEXT style prop
        this.layer.markRenderDirty();
        this.layer.markTransformDirty();
    }
}
