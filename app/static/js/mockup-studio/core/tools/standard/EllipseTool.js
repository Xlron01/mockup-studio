import { ITool } from '../ITool.js';

export class EllipseTool extends ITool {
    constructor() {
        super('ellipse', 'Ellipse Tool', 'crosshair');
    }

    onPointerDown(event, context) {
        return {
            transition: 'DrawingShape',
            data: { shapeType: 'ELLIPSE' }
        };
    }
}
