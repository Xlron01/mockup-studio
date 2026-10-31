/**
 * PointerEventEx.js
 * A normalized event object used by the Interaction State Machine.
 */
import { Vector2 } from '../math/Vector2.js';

export class PointerEventEx {
    constructor(originalEvent, viewport) {
        this.originalEvent = originalEvent;
        this.pointerId = originalEvent.pointerId;
        this.pointerType = originalEvent.pointerType || 'mouse'; // 'mouse', 'pen', 'touch'
        this.buttons = originalEvent.buttons;
        this.pressure = originalEvent.pressure || 0.5;

        this.modifiers = {
            shift: originalEvent.shiftKey || false,
            ctrl: originalEvent.ctrlKey || false,
            alt: originalEvent.altKey || false,
            meta: originalEvent.metaKey || false,
        };

        // We assume originalEvent has offsetX/offsetY which is relative to the canvas.
        const x = originalEvent.offsetX !== undefined ? originalEvent.offsetX : originalEvent.clientX;
        const y = originalEvent.offsetY !== undefined ? originalEvent.offsetY : originalEvent.clientY;
        
        // Ensure viewport is provided, else fallback
        if (viewport) {
            this.screenPosition = new Vector2(x, y);
            this.worldPosition = viewport.screenToWorld(this.screenPosition.x, this.screenPosition.y);
        } else {
            // fallback (mostly for testing if viewport isn't mocked properly)
            this.screenPosition = new Vector2(x, y);
            this.worldPosition = new Vector2(x, y);
        }
        
        // Delta will be injected by the InputManager/InteractionManager as it requires previous state
        this.delta = null; // Vector2 screen space delta
    }
}
