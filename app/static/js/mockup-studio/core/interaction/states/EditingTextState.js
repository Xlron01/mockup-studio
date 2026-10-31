import { State } from '../State.js';
import { TextLayer } from '../../document/layers/TextLayer.js';

export class EditingTextState extends State {
    onEnter(context) {
        console.log('[EditingTextState] Entered', context.intentData);
        context.setCursor('text');
        
        const position = context.intentData?.position || context.lastPointerDownEvent.worldPosition;
        
        // Check if we clicked an existing text layer, else create a new one
        // For simplicity right now, always create a new one if not provided
        let targetLayer = context.intentData?.layer;
        
        if (!targetLayer) {
            const id = 'text_' + Date.now();
            targetLayer = new TextLayer(id, 'Text', '');
            targetLayer.x = position.x;
            targetLayer.y = position.y;
            targetLayer.width = 100; // Will auto-resize usually
            targetLayer.height = 20;
            
            const activePage = context.sceneGraph.getActivePage();
            if (activePage) {
                activePage.addChild(targetLayer);
                context.selection.select(id);
            }
        }
        
        // Tell the UI to show the textarea
        if (context.eventBus) {
            context.eventBus.emit('text:editing:start', { 
                layer: targetLayer, 
                position: position 
            });
        }
    }
    
    // When text editing stops (triggered by UI emitting an event, which then cancels this state)
    onCancel(context) {
        if (context.eventBus) {
            context.eventBus.emit('text:editing:stop');
        }
        return { transition: 'Idle' };
    }
}
