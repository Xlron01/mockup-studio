import { State } from '../State.js';
import { VectorLayer } from '../../document/layers/VectorLayer.js';

export class DrawingShapeState extends State {
    onEnter(context) {
        console.log('[DrawingShapeState] Entered', context.intentData);
        context.setCursor('crosshair');

        const shapeType = context.intentData?.shapeType || 'RECTANGLE';
        const startPos = context.lastPointerDownEvent.worldPosition;
        
        // Generate a simple ID
        const id = 'shape_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
        
        this.newLayer = new VectorLayer(id, shapeType === 'RECTANGLE' ? 'Rectangle' : 'Ellipse', shapeType);
        this.newLayer.x = startPos.x;
        this.newLayer.y = startPos.y;
        this.newLayer.width = 0;
        this.newLayer.height = 0;
        
        this.startPos = startPos;
        
        // Add to active page
        const activePage = context.sceneGraph.getActivePage();
        if (activePage) {
            activePage.addChild(this.newLayer);
            context.selection.select(id); // Select it immediately
        }
    }

    onPointerMove(context, event) {
        if (!this.newLayer) return null;

        const currentPos = event.worldPosition;
        
        // Calculate new bounds, handling negative width/height (dragging top-left)
        const minX = Math.min(this.startPos.x, currentPos.x);
        const minY = Math.min(this.startPos.y, currentPos.y);
        const maxX = Math.max(this.startPos.x, currentPos.x);
        const maxY = Math.max(this.startPos.y, currentPos.y);

        this.newLayer.x = minX;
        this.newLayer.y = minY;
        this.newLayer.width = maxX - minX;
        this.newLayer.height = maxY - minY;

        this.newLayer.markRenderDirty();
        
        return null;
    }

    onPointerUp(context, event) {
        if (this.newLayer && (this.newLayer.width < 1 || this.newLayer.height < 1)) {
            // Default size if just clicked
            this.newLayer.width = 100;
            this.newLayer.height = 100;
            this.newLayer.markRenderDirty();
        }
        
        // Clean up and return to Idle
        this.newLayer = null;
        return { transition: 'Idle' };
    }
}
