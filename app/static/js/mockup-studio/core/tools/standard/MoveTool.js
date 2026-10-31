import { ITool } from '../ITool.js';

export class MoveTool extends ITool {
    constructor() {
        super('move', 'Move Tool', 'default');
    }

    // Move Tool doesn't emit drawing intents. It returns null, letting
    // InteractionManager use its default behavior (Select, Drag, Marquee).
    onPointerDown(event, context) {
        return null; 
    }
}
