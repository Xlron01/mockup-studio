import { ITool } from '../ITool.js';

export class TextTool extends ITool {
    constructor() {
        super('text', 'Text Tool', 'text');
    }

    onPointerDown(event, context) {
        return {
            transition: 'EditingText',
            data: { position: { x: event.worldPosition.x, y: event.worldPosition.y } }
        };
    }
}
