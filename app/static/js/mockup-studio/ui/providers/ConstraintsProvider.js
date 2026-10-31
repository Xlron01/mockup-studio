import { HConstraint, VConstraint } from '../../core/constraints/ConstraintTypes.js';
import { ChangePropertyCommand } from '../../core/commands/ChangePropertyCommand.js';

export class ConstraintsProvider {
    /**
     * Determines if this provider should be active for the current selection.
     */
    canHandle(selection, sceneGraph) {
        const ids = selection.getSelectedIds();
        if (ids.length === 0) return false;
        
        // Figma usually shows constraints for anything inside a Frame/Page.
        // It does not show constraints for the top-level Page/Frame itself.
        for (const id of ids) {
            const layer = sceneGraph.findById(id);
            if (!layer || !layer.parent || layer.parent.id === 'root') {
                return false;
            }
        }
        return true;
    }

    /**
     * Renders the UI for Constraints.
     * @param {HTMLElement} container - The DOM element to render into.
     * @param {object} context - { selection, sceneGraph, commandManager, eventBus }
     */
    render(container, context) {
        const ids = context.selection.getSelectedIds();
        const firstLayer = context.sceneGraph.findById(ids[0]);
        if (!firstLayer || !firstLayer.constraints) return;

        // Simple HTML structure
        container.innerHTML = `
            <div class="inspector-section">
                <div class="inspector-section-header">
                    <h3>Constraints</h3>
                </div>
                <div class="inspector-row">
                    <label>Horizontal</label>
                    <select id="h-constraint-select" class="prop-input">
                        <option value="LEFT">Left</option>
                        <option value="RIGHT">Right</option>
                        <option value="LEFT_RIGHT">Left & Right</option>
                        <option value="CENTER">Center</option>
                        <option value="SCALE">Scale</option>
                    </select>
                </div>
                <div class="inspector-row">
                    <label>Vertical</label>
                    <select id="v-constraint-select" class="prop-input">
                        <option value="TOP">Top</option>
                        <option value="BOTTOM">Bottom</option>
                        <option value="TOP_BOTTOM">Top & Bottom</option>
                        <option value="CENTER">Center</option>
                        <option value="SCALE">Scale</option>
                    </select>
                </div>
            </div>
        `;

        const hSelect = container.querySelector('#h-constraint-select');
        const vSelect = container.querySelector('#v-constraint-select');

        // Set initial values
        hSelect.value = firstLayer.constraints.horizontal;
        vSelect.value = firstLayer.constraints.vertical;

        // Change handlers
        hSelect.addEventListener('change', (e) => this._apply(context, ids, 'horizontal', e.target.value));
        vSelect.addEventListener('change', (e) => this._apply(context, ids, 'vertical', e.target.value));
    }

    _apply(context, layerIds, axis, value) {
        // We use the existing ChangePropertyCommand, but target `constraints` object
        for (const id of layerIds) {
            const layer = context.sceneGraph.findById(id);
            if (layer && layer.constraints) {
                // To support nested property changes natively, we modify the object.
                // Since ChangePropertyCommand expects a shallow property, we clone the object.
                const newConstraints = { ...layer.constraints };
                newConstraints[axis] = value;
                
                const cmd = new ChangePropertyCommand(
                    id, 
                    'constraints', 
                    layer.constraints, 
                    newConstraints
                );
                context.commandManager.push(cmd);
            }
        }
    }
}
