/**
 * MoveLayerCommand.js
 * Command to reorder a layer within the SceneGraph (change parent or index).
 */
export class MoveLayerCommand {
    /**
     * @param {SceneGraph} sceneGraph
     * @param {string} layerId - the layer to move
     * @param {string} targetParentId - ID of the new parent (page or group/frame)
     * @param {number} targetIndex - position within the new parent's children
     */
    constructor(sceneGraph, layerId, targetParentId, targetIndex) {
        this.sceneGraph = sceneGraph;
        this.layerId = layerId;
        this.targetParentId = targetParentId;
        this.targetIndex = targetIndex;

        // Capture previous state for undo
        const layer = this.sceneGraph.findById(layerId);
        const parent = this.sceneGraph.findParentOf(layerId);
        this.prevParentId = parent ? parent.id : null;
        this.prevIndex = parent ? parent.children.indexOf(layer) : -1;
    }

    execute() {
        this.sceneGraph.reorderLayer(this.layerId, this.targetParentId, this.targetIndex);
    }

    undo() {
        this.sceneGraph.reorderLayer(this.layerId, this.prevParentId, this.prevIndex);
    }

    redo() {
        this.execute();
    }
}
