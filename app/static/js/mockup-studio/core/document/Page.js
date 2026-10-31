import { Layer } from './Layer.js';

/**
 * Page.js
 * Represents a single page within a project, holding multiple frames/layers.
 */
export class Page {
    constructor(id, name = 'Page 1') {
        this.id = id || crypto.randomUUID();
        this.name = name;
        this.children = []; // Root layers (typically Frames)
    }

    addLayer(layer) {
        if (!(layer instanceof Layer)) {
            throw new Error('Can only add Layer instances to Page.');
        }
        if (layer.parent) {
            layer.parent.removeChild(layer);
        }
        this.children.push(layer);
    }

    removeLayer(layer) {
        const index = this.children.indexOf(layer);
        if (index > -1) {
            this.children.splice(index, 1);
            layer.parent = null;
        }
    }
}
