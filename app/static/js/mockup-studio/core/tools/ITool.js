/**
 * ITool.js
 * Interface for all tools in the system.
 */
export class ITool {
    constructor(id, name, cursor) {
        this.id = id;
        this.name = name;
        this.cursor = cursor; // The CSS cursor to show when tool is active
    }

    /**
     * Called when the tool is activated.
     * @param {InteractionContext} context 
     */
    activate(context) {}

    /**
     * Called when the tool is deactivated.
     * @param {InteractionContext} context 
     */
    deactivate(context) {}

    /**
     * Handle Pointer Down
     * @param {PointerEventEx} event 
     * @param {InteractionContext} context 
     * @returns {Object|null} Intent object { transition: string, data: object } or null
     */
    onPointerDown(event, context) { return null; }

    /**
     * Handle Pointer Move (usually when not dragging)
     * @param {PointerEventEx} event 
     * @param {InteractionContext} context 
     * @returns {Object|null}
     */
    onPointerMove(event, context) { return null; }

    /**
     * Handle Pointer Up
     * @param {PointerEventEx} event 
     * @param {InteractionContext} context 
     * @returns {Object|null}
     */
    onPointerUp(event, context) { return null; }
}
