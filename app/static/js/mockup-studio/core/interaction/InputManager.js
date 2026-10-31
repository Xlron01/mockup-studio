import { PointerEventEx } from './PointerEventEx.js';

/**
 * InputManager.js
 * Captures raw DOM events from the Canvas and dispatches normalized PointerEventEx to the InteractionManager.
 */
export class InputManager {
    constructor(canvas, interactionManager, viewport, appContext = {}) {
        this.canvas = canvas;
        this.interactionManager = interactionManager;
        this.viewport = viewport;
        this.appContext = appContext;

        this.lastScreenPos = null;

        this._bindEvents();
    }

    _bindEvents() {
        // Pointer Events
        this.canvas.addEventListener('pointerdown', this.onPointerDown.bind(this));
        this.canvas.addEventListener('pointermove', this.onPointerMove.bind(this));
        this.canvas.addEventListener('pointerup', this.onPointerUp.bind(this));
        this.canvas.addEventListener('pointercancel', this.onPointerCancel.bind(this));
        
        // Wheel
        this.canvas.addEventListener('wheel', this.onWheel.bind(this), { passive: false });

        // Keyboard
        // Note: Keyboard events usually need tabindex="0" on canvas or attaching to window
        window.addEventListener('keydown', this.onKeyDown.bind(this));
        window.addEventListener('keyup', this.onKeyUp.bind(this));
    }

    _createNormalizedEvent(e) {
        const ev = new PointerEventEx(e, this.viewport);
        
        if (this.lastScreenPos) {
            ev.delta = ev.screenPosition.subtract(this.lastScreenPos);
        } else {
            ev.delta = this.viewport.createVector(0, 0); // No delta on first event
        }
        
        // We only update lastScreenPos on move/down/up.
        this.lastScreenPos = ev.screenPosition;
        return ev;
    }

    onPointerDown(e) {
        // Prevent default text selection, etc.
        e.preventDefault();
        this.canvas.setPointerCapture(e.pointerId);
        
        // Reset last pos on fresh down just to be safe
        this.lastScreenPos = null; 
        
        const normalized = this._createNormalizedEvent(e);
        
        if (this.appContext.mode === 'prototype' && this.appContext.prototypeEngine) {
            this.appContext.prototypeEngine.handlePointer(normalized);
        } else {
            this.interactionManager.handlePointerDown(normalized);
        }
    }

    onPointerMove(e) {
        // We only send move events if something actually happened or just constantly
        const normalized = this._createNormalizedEvent(e);
        this.interactionManager.handlePointerMove(normalized);
    }

    onPointerUp(e) {
        const normalized = this._createNormalizedEvent(e);
        this.interactionManager.handlePointerUp(normalized);
        this.lastScreenPos = null; // Clear delta tracking
        this.canvas.releasePointerCapture(e.pointerId);
    }

    onPointerCancel(e) {
        this.interactionManager.handleCancel();
        this.lastScreenPos = null;
    }

    onWheel(e) {
        // Usually handled by viewport directly or passed to manager.
        e.preventDefault();
        this.interactionManager.handleWheel(e); // Raw event for now, could be normalized
    }

    onKeyDown(e) {
        if (e.key === 'Escape') {
            this.interactionManager.handleCancel();
        }
        this.interactionManager.handleKeyDown(e);
    }

    onKeyUp(e) {
        this.interactionManager.handleKeyUp(e);
    }
}
