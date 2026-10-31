/**
 * PrototypeLink.js
 * Phase 15: Data model for a single Prototype interaction.
 * Stored in layer.prototypeLinks[].
 */
export const PrototypeTrigger = {
    ON_CLICK:        'onClick',
    ON_HOVER:        'onHover',
    ON_MOUSE_ENTER:  'onMouseEnter',
    ON_MOUSE_LEAVE:  'onMouseLeave',
};

export const PrototypeAction = {
    NAVIGATE:       'NAVIGATE',    // Go to a destination FrameLayer
    BACK:           'BACK',        // Navigate back in history stack
    OVERLAY:        'OVERLAY',     // Show destination Frame as overlay
    CLOSE_OVERLAY:  'CLOSE_OVERLAY',
};

export const PrototypeAnimation = {
    INSTANT:     'INSTANT',
    DISSOLVE:    'DISSOLVE',
    SLIDE_LEFT:  'SLIDE_LEFT',   // Phase 16+ 
    SLIDE_RIGHT: 'SLIDE_RIGHT',  // Phase 16+
    PUSH:        'PUSH',         // Phase 16+
};

export class PrototypeLink {
    constructor({
        id = crypto.randomUUID(),
        sourceLayerId = null,
        trigger = PrototypeTrigger.ON_CLICK,
        action = PrototypeAction.NAVIGATE,
        destinationFrameId = null,
        animation = PrototypeAnimation.INSTANT,
        animationDuration = 300,
    } = {}) {
        this.id = id;
        this.sourceLayerId = sourceLayerId;
        this.trigger = trigger;
        this.action = action;
        this.destinationFrameId = destinationFrameId;
        this.animation = animation;
        this.animationDuration = animationDuration;
    }
}
