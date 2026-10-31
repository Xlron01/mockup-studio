/**
 * State.js
 * Base interface for all Interaction States.
 */
export class State {
    onEnter(context) {}
    
    onExit(context) {}
    
    onPointerDown(context, event) {}
    
    onPointerMove(context, event) {}
    
    onPointerUp(context, event) {}
    
    onWheel(context, event) {}
    
    onKeyDown(context, event) {}
    
    onKeyUp(context, event) {}
    
    onCancel(context) {}
    
    update(deltaTime) {}
}
