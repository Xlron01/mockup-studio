import { Layer } from '../Layer.js';

/**
 * ImageLayer.js
 * A layer that renders a bitmap image.
 */
export class ImageLayer extends Layer {
    constructor(id, name = 'Image') {
        super(id, 'image', name);
        
        // Image-specific properties
        this.imageHash = null; // Refers to an asset in ResourceManager
        this.imageElement = null; // The loaded HTMLImageElement
        this.scaleMode = 'FILL'; // 'FILL', 'FIT', 'CROP', 'TILE'
    }

    setImage(hash, element) {
        this.imageHash = hash;
        this.imageElement = element;
        this.markRenderDirty();
    }
}
