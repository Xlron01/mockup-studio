import { Layer } from '../Layer.js';

/**
 * VectorLayer.js
 * Represents basic shapes (Rectangle, Ellipse, Custom Path).
 */
export class VectorLayer extends Layer {
    constructor(id, name = 'Rectangle', shapeType = 'RECTANGLE') {
        super(id, 'vector', name);
        
        this.shapeType = shapeType; // 'RECTANGLE', 'ELLIPSE', 'POLYGON', 'STAR', 'PATH'
        
        // Vector-specific properties
        this.pathData = null; // Used if shapeType is PATH
        
        // Default style
        this.style.fill = '#d9d9d9';
        this.style.stroke = null;
        this.style.strokeWidth = 1;
    }
}
