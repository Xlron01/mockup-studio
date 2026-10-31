/**
 * CanvasOverlayController.js
 * Manages DOM overlays on top of the Canvas (e.g. text editing textarea).
 */
export class CanvasOverlayController {
    constructor(eventBus, canvasContainer, viewport) {
        this.eventBus = eventBus;
        this.container = canvasContainer;
        this.viewport = viewport;
        this.activeInput = null;

        this.bindEvents();
    }

    bindEvents() {
        this.eventBus.on('text:editing:start', (payload) => {
            console.log('[CanvasOverlay] text:editing:start', payload);
            this.showTextInput(payload.layer, payload.position);
        });

        this.eventBus.on('text:editing:stop', () => {
            console.log('[CanvasOverlay] text:editing:stop');
            this.hideTextInput();
        });
    }

    showTextInput(layer, position) {
        if (this.activeInput) this.hideTextInput();

        const input = document.createElement('textarea');
        input.value = layer.text || '';
        
        // Convert world position to screen position for overlay
        const screenPos = this.viewport.worldToScreen(position.x, position.y);
        
        input.style.position = 'absolute';
        input.style.left = `${screenPos.x}px`;
        input.style.top = `${screenPos.y}px`;
        input.style.minWidth = '100px';
        input.style.minHeight = '30px';
        input.style.zIndex = '1000';
        input.style.background = 'transparent';
        input.style.color = layer.style.fill || '#000';
        // Wait, text layer has styling that we should mirror roughly, but for now just a basic input
        input.style.border = '1px solid #0071e3';
        input.style.outline = 'none';
        input.style.resize = 'both';

        this.container.appendChild(input);
        input.focus();

        // When user clicks outside or blurs, we might want to tell the interaction manager
        input.addEventListener('blur', () => {
            // Update the layer text
            layer.text = input.value;
            layer.markBoundsDirty();
            layer.markRenderDirty();
            
            // Note: properly we should tell InteractionManager to handleCancel or handlePointerDown outside
            // For now just hide and emit stop
            this.eventBus.emit('text:editing:stop');
        });

        // Enter to finish editing (Shift+Enter for new line)
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                input.blur();
            }
            if (e.key === 'Escape') {
                this.eventBus.emit('text:editing:stop'); // cancel
            }
        });

        this.activeInput = input;
    }

    hideTextInput() {
        if (this.activeInput && this.activeInput.parentNode) {
            this.activeInput.parentNode.removeChild(this.activeInput);
            this.activeInput = null;
        }
    }
}
