/**
 * ChangePropertyCommand.js
 * Command to change one or more properties on one or more layers.
 * Supports previewing changes (for live drag) and committing them to history.
 */
export class ChangePropertyCommand {
    /**
     * @param {SceneGraph} sceneGraph 
     * @param {Array<string>} layerIds 
     * @param {Object} properties - e.g. { width: 500, style: { fill: '#f00' } }
     * @param {EventBus} [eventBus] - optional, needed for component sync
     */
    constructor(sceneGraph, layerIds, properties, eventBus = null) {
        this.sceneGraph = sceneGraph;
        this.eventBus = eventBus;
        this.layerIds = layerIds;
        this.newProperties = properties;
        
        // Save previous state for undo
        this.previousStates = {};
        this.layers = [];
        
        this.layerIds.forEach(id => {
            const layer = this.sceneGraph.findById(id);
            if (layer) {
                this.layers.push(layer);
                // Deep copy the old properties we are about to change
                this.previousStates[id] = this._extractProperties(layer, this.newProperties);
            }
        });
    }

    _extractProperties(layer, propertyMap) {
        const extracted = {};
        for (const key in propertyMap) {
            if (typeof propertyMap[key] === 'object' && propertyMap[key] !== null) {
                extracted[key] = { ...layer[key] }; // shallow copy of nested object (like style)
            } else {
                extracted[key] = layer[key];
            }
        }
        return extracted;
    }

    _applyProperties(layer, propertyMap) {
        for (const key in propertyMap) {
            if (typeof propertyMap[key] === 'object' && propertyMap[key] !== null) {
                if (!layer[key]) layer[key] = {};
                Object.assign(layer[key], propertyMap[key]);
            } else {
                layer[key] = propertyMap[key];
            }
        }
        layer.markBoundsDirty();
        layer.markRenderDirty();

        // Phase 14: If this layer is an Instance, auto-register overrides
        if (layer.sourceId) {
            for (const key in propertyMap) {
                if (typeof propertyMap[key] === 'object' && propertyMap[key] !== null) {
                    // e.g. { style: { fill: '#f00' } } → 'style.fill'
                    for (const subKey in propertyMap[key]) {
                        layer.overrides[`${key}.${subKey}`] = propertyMap[key][subKey];
                    }
                } else {
                    layer.overrides[key] = propertyMap[key];
                }
            }
        }
    }

    /**
     * Preview the change without committing to history.
     * Useful for live slider dragging.
     */
    preview(previewProperties = null) {
        const propsToApply = previewProperties || this.newProperties;
        this.layers.forEach(layer => {
            this._applyProperties(layer, propsToApply);
        });
        // We do not push to history here.
        // The EvaluationEngine should be scheduled to update outside this.
    }

    /**
     * Commit the change.
     */
    execute() {
        this.layers.forEach(layer => {
            this._applyProperties(layer, this.newProperties);
        });
        
        // Phase 14: If any edited layer is a Master Component, notify instances to sync
        this.layers.forEach(layer => {
            if (layer.isComponent && this.eventBus) {
                this.eventBus.emit('component:changed', { masterId: layer.id });
            }
        });
    }

    undo() {
        this.layers.forEach(layer => {
            const oldProps = this.previousStates[layer.id];
            if (oldProps) {
                this._applyProperties(layer, oldProps);
            }
        });
    }

    redo() {
        this.execute();
    }
}
