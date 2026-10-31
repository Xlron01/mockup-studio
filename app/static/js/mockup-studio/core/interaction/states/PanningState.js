import { State } from '../State.js';

export class PanningState extends State {
    onEnter(context) {
        context.setCursor('grabbing');
    }

    onPointerMove(context, event) {
        // Panning is direct manipulation of viewport offset using screen delta.
        // However, viewport offset is usually top-left, so moving mouse right means
        // offset decreases (view goes left relative to world).
        // Let's assume Viewport translates context. 
        context.viewport.x -= event.delta.x / context.viewport.zoom;
        context.viewport.y -= event.delta.y / context.viewport.zoom;
        
        context.evaluationEngine.scheduleUpdate(); // May need to force render if just panning
        
        // Alternatively, if evaluationEngine doesn't handle panning dirtiness, 
        // we manually fire a redraw event. Assuming EvaluationEngine has a markRenderDirty equivalent.
        return null;
    }

    onPointerUp(context, event) {
        return 'pointerUp';
    }

    onKeyUp(context, event) {
        if (event.key === ' ' || event.code === 'Space') {
            return 'spaceUp';
        }
        return null;
    }
}
