/**
 * EventTypes.js
 * Centralized list of all events broadcasted over the EventBus.
 */
export const EventTypes = {
    // Project & Document Events
    PROJECT_LOADED: 'PROJECT_LOADED',
    PAGE_CHANGED: 'PAGE_CHANGED',
    LAYER_ADDED: 'LAYER_ADDED',
    LAYER_REMOVED: 'LAYER_REMOVED',
    
    // Selection Events
    SELECTION_CHANGED: 'SELECTION_CHANGED',
    HOVER_CHANGED: 'HOVER_CHANGED',

    // Viewport Events
    VIEWPORT_CHANGED: 'VIEWPORT_CHANGED',

    // Tool & Interaction Events
    TOOL_CHANGED: 'TOOL_CHANGED',
    INTERACTION_STATE_CHANGED: 'INTERACTION_STATE_CHANGED',

    // History Events
    HISTORY_CHANGED: 'HISTORY_CHANGED'
};
