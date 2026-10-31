import { IdleState } from './states/IdleState.js';
import { HoverState } from './states/HoverState.js';
import { PressingState } from './states/PressingState.js';
import { DraggingState } from './states/DraggingState.js';
import { MarqueeSelectingState } from './states/MarqueeSelectingState.js';
import { PanningState } from './states/PanningState.js';
import { ResizingState } from './states/ResizingState.js';
import { RotatingState } from './states/RotatingState.js';
import { DrawingShapeState } from './states/DrawingShapeState.js';
import { EditingTextState } from './states/EditingTextState.js';
import { PenDrawingState } from './states/PenDrawingState.js';

const TRANSITIONS = {
    Idle: {
        pointerDown_onLayer:    'Pressing',
        pointerDown_onCanvas:   'MarqueeSelecting',
        pointerDown_withTool:   'DrawingShape',
        pointerMove_overLayer:  'Hover',
        pointerMove_outsideLayer: 'Idle',
        spaceDown:              'Panning',
    },
    Hover: {
        pointerMove_outsideLayer: 'Idle',
        pointerDown_onLayer:      'Pressing',
        pointerDown_onCanvas:     'MarqueeSelecting',
    },
    Pressing: {
        moveAboveThreshold:     'Dragging',
        pointerUp:              'Idle',
        moveOnHandle:           'Resizing',
    },
    Dragging:           { pointerUp: 'Idle', cancel: 'Idle' },
    Resizing:           { pointerUp: 'Idle', cancel: 'Idle' },
    Rotating:           { pointerUp: 'Idle', cancel: 'Idle' },
    MarqueeSelecting:   { pointerUp: 'Idle', cancel: 'Idle' },
    Panning:            { pointerUp: 'Idle', spaceUp: 'Idle' },
    DrawingShape:       { pointerUp: 'Idle', cancel: 'Idle' },
    EditingText:        { escape: 'Idle', clickOutside: 'Idle' },
    PenDrawing:         { escape: 'Idle', closePath: 'Idle' },
};

export class InteractionManager {
    constructor(context) {
        this.context = context;
        
        // Initialize state instances
        this.states = {
            Idle: new IdleState(),
            Hover: new HoverState(),
            Pressing: new PressingState(),
            Dragging: new DraggingState(),
            MarqueeSelecting: new MarqueeSelectingState(),
            Panning: new PanningState(),
            Resizing: new ResizingState(),
            Rotating: new RotatingState(),
            DrawingShape: new DrawingShapeState(),
            EditingText: new EditingTextState(),
            PenDrawing: new PenDrawingState()
        };

        this.currentStateName = 'Idle';
        this.currentState = this.states.Idle;
        this.currentState.onEnter(this.context);
        
        // Phase 15: Support disabling for Prototype Mode
        this.isDisabled = false;
    }

    _transition(intent) {
        if (!intent) return; // No transition needed

        let nextStateName = null;
        let data = null;

        if (typeof intent === 'string') {
            const possibleTransitions = TRANSITIONS[this.currentStateName];
            if (possibleTransitions && possibleTransitions[intent]) {
                nextStateName = possibleTransitions[intent];
            }
        } else if (typeof intent === 'object' && intent.transition) {
            // Direct state transition from tool intent
            nextStateName = intent.transition;
            data = intent.data;
        }

        if (nextStateName && this.states[nextStateName]) {
            // Allow state to clean up
            this.currentState.onExit(this.context);
            
            // Switch state
            this.currentStateName = nextStateName;
            this.currentState = this.states[nextStateName];
            
            // Store intent data in context for the new state to consume if needed
            if (data) {
                this.context.intentData = data;
            } else {
                this.context.intentData = null;
            }
            
            // Initialize new state
            this.currentState.onEnter(this.context);
        }
    }

    forceTransitionTo(stateName) {
        if (this.states[stateName]) {
            this.currentState.onExit(this.context);
            this.currentStateName = stateName;
            this.currentState = this.states[stateName];
            this.context.intentData = null;
            this.currentState.onEnter(this.context);
        }
    }

    disable() {
        this.isDisabled = true;
    }

    enable() {
        this.isDisabled = false;
    }

    handlePointerDown(event) {
        if (this.isDisabled) return;

        // Intercept Space for panning globally before passing to state
        if (event.modifiers.space || this.context.isSpaceDown) {
            this._transition('spaceDown');
            // Ensure last event is stored for dragging delta, etc.
            this.context.lastPointerDownEvent = event;
            this.context.lastPointerEvent = event;
            return;
        }

        this.context.lastPointerDownEvent = event;
        this.context.lastPointerEvent = event;

        let intent = null;
        
        // Delegate to active tool if in Idle state
        if (this.context.toolManager && this.currentStateName === 'Idle') {
            const activeTool = this.context.toolManager.getActiveTool();
            if (activeTool) {
                intent = activeTool.onPointerDown(event, this.context);
            }
        }

        if (!intent) {
            intent = this.currentState.onPointerDown(this.context, event);
        }
        
        this._transition(intent);
    }

    handlePointerMove(event) {
        if (this.isDisabled) return;

        // We only transition space panning if not already dragging/etc.
        const intent = this.currentState.onPointerMove(this.context, event);
        this.context.lastPointerEvent = event;
        this._transition(intent);
    }

    handlePointerUp(event) {
        if (this.isDisabled) return;

        const intent = this.currentState.onPointerUp(this.context, event);
        this.context.lastPointerEvent = event;
        this._transition(intent);
    }

    handleWheel(event) {
        if (this.isDisabled) return;

        const intent = this.currentState.onWheel(this.context, event);
        this._transition(intent);
    }

    handleKeyDown(event) {
        if (this.isDisabled) return;

        // Track space key globally for panning
        if (event.key === ' ' || event.code === 'Space') {
            this.context.isSpaceDown = true;
            if (this.currentStateName === 'Idle' || this.currentStateName === 'Hover') {
                this._transition('spaceDown');
            }
        }
        const intent = this.currentState.onKeyDown(this.context, event);
        this._transition(intent);
    }

    handleKeyUp(event) {
        if (this.isDisabled) return;

        if (event.key === ' ' || event.code === 'Space') {
            this.context.isSpaceDown = false;
        }
        const intent = this.currentState.onKeyUp(this.context, event);
        this._transition(intent);
    }

    handleCancel() {
        if (this.isDisabled) return;

        const intent = this.currentState.onCancel(this.context);
        this._transition(intent);
    }
}
