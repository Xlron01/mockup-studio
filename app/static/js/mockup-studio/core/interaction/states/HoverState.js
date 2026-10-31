import { State } from '../State.js';

export class HoverState extends State {
    onEnter(context) {
        context.setCursor('pointer');
    }

    onPointerMove(context, event) {
        const hits = context.sceneGraph.queryPoint(event.worldPosition);
        const topHit = hits.length > 0 ? hits[hits.length - 1] : null;

        if (!topHit) {
            context.selection.setHovered(null);
            return 'pointerMove_outsideLayer'; // Will trigger transition back to Idle
        } else {
            context.selection.setHovered(topHit.id);
        }
        return null;
    }

    onPointerDown(context, event) {
        const hits = context.sceneGraph.queryPoint(event.worldPosition);
        const topHit = hits.length > 0 ? hits[hits.length - 1] : null;
        
        if (topHit) {
            context.activeLayer = topHit;
            return 'pointerDown_onLayer';
        }
        return 'pointerDown_onCanvas';
    }
}
