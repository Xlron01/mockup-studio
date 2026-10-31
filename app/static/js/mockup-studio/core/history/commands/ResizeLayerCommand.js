import { Command } from '../Command.js';

export class ResizeLayerCommand extends Command {
    constructor(layerId, initialBounds, newBounds) {
        super();
        this.layerId = layerId;
        this.initialBounds = { ...initialBounds };
        this.newBounds = { ...newBounds };
    }

    execute(context) {
        const layer = context.sceneGraph.findById(this.layerId);
        if (!layer) return;
        
        layer.transform.x = this.newBounds.x;
        layer.transform.y = this.newBounds.y;
        layer.width = this.newBounds.width;
        layer.height = this.newBounds.height;
        
        layer.markTransformDirty();
        context.evaluationEngine.scheduleUpdate();
        context.eventBus.emit('scenegraph:changed');
    }

    undo(context) {
        const layer = context.sceneGraph.findById(this.layerId);
        if (!layer) return;
        
        layer.transform.x = this.initialBounds.x;
        layer.transform.y = this.initialBounds.y;
        layer.width = this.initialBounds.width;
        layer.height = this.initialBounds.height;
        
        layer.markTransformDirty();
        context.evaluationEngine.scheduleUpdate();
        context.eventBus.emit('scenegraph:changed');
    }
}
