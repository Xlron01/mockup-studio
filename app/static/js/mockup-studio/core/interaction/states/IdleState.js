import { State } from '../State.js';

export class IdleState extends State {
    onEnter(context) {
        context.setCursor('default');
    }

    onPointerDown(context, event) {
        // Panning check (could also be handled by InputManager tracking Space key,
        // but checking event.modifiers or a global key state works. Let's assume space isn't in modifiers yet, 
        // we might need to check a key state, or just return the intent.)
        
        // Let's assume space is handled at the manager level or here if it's in modifiers.
        
        const hits = context.sceneGraph.queryPoint(event.worldPosition);
        const topHit = hits.length > 0 ? hits[hits.length - 1] : null;

        if (topHit) {
            context.selection.setHovered(topHit.id);
            // We store the layer so the next state (Pressing) knows what we clicked.
            // A clean way is to attach it to the context temporarily.
            context.activeLayer = topHit;
            return 'pointerDown_onLayer';
        }
        
        return 'pointerDown_onCanvas';
    }

    onPointerMove(context, event) {
        const hits = context.sceneGraph.queryPoint(event.worldPosition);
        const topHit = hits.length > 0 ? hits[hits.length - 1] : null;

        if (topHit) {
            context.selection.setHovered(topHit.id);
            return 'pointerMove_overLayer';
        } else {
            context.selection.setHovered(null);
        }
        return null;
    }
}
