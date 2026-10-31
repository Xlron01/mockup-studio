/**
 * RenameLayerCommand.js
 * Command to change a layer's name with full Undo/Redo support.
 */
export class RenameLayerCommand {
    /**
     * @param {SceneGraph} sceneGraph
     * @param {string} layerId
     * @param {string} newName
     */
    constructor(sceneGraph, layerId, newName) {
        this.sceneGraph = sceneGraph;
        this.layerId = layerId;
        this.newName = newName;

        const layer = this.sceneGraph.findById(layerId);
        this.prevName = layer ? layer.name : '';
    }

    execute() {
        const layer = this.sceneGraph.findById(this.layerId);
        if (layer) {
            layer.name = this.newName;
            layer.markRenderDirty();
        }
    }

    undo() {
        const layer = this.sceneGraph.findById(this.layerId);
        if (layer) {
            layer.name = this.prevName;
            layer.markRenderDirty();
        }
    }

    redo() {
        this.execute();
    }
}
