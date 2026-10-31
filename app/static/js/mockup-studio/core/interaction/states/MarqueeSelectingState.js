import { State } from '../State.js';
import { Rect } from '../../math/Rect.js';

export class MarqueeSelectingState extends State {
    onEnter(context) {
        context.setCursor('crosshair');
        this.startWorldPos = context.lastPointerDownEvent.worldPosition;
    }

    onPointerMove(context, event) {
        const x = Math.min(this.startWorldPos.x, event.worldPosition.x);
        const y = Math.min(this.startWorldPos.y, event.worldPosition.y);
        const w = Math.abs(event.worldPosition.x - this.startWorldPos.x);
        const h = Math.abs(event.worldPosition.y - this.startWorldPos.y);

        const marqueeRect = new Rect(x, y, w, h);
        
        // Expose marquee to context so renderer can draw it later
        context.marqueeRect = marqueeRect;

        // Query scene graph
        const hits = context.sceneGraph.queryRect(marqueeRect);
        
        // Live update selection
        context.selection.setSelection(hits.map(layer => layer.id));

        return null;
    }

    onPointerUp(context, event) {
        context.marqueeRect = null;
        return 'pointerUp';
    }

    onCancel(context) {
        context.marqueeRect = null;
        return 'cancel';
    }
}
