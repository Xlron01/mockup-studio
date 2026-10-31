import { ITool } from '../ITool.js';

export class RectangleTool extends ITool {
    constructor() {
        super('rectangle', 'Rectangle Tool', 'crosshair');
    }

    onPointerDown(event, context) {
        return {
            transition: 'DrawingShape',
            data: { shapeType: 'RECTANGLE' }
        };
    }
}
