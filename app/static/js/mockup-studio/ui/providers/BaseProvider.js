/**
 * BaseProvider.js
 * Base class for all Dynamic Inspector property providers.
 */
import { ChangePropertyCommand } from '../../core/commands/ChangePropertyCommand.js';

export class BaseProvider {
    constructor(appContext, container) {
        this.appContext = appContext;
        this.container = container; // The DOM element to append to
        this.layers = []; // Current selection
        
        this.element = document.createElement('div');
        this.element.className = 'section';
        this.container.appendChild(this.element);
    }

    update(layers) {
        this.layers = layers;
        this.render();
    }

    render() {
        // Override in subclass
    }

    destroy() {
        if (this.element && this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
    }

    // Helper for creating two-way bound inputs
    createInputRow(label, key, isStyle = false, type = 'number') {
        const row = document.createElement('div');
        row.className = 'field-row';
        row.style.marginBottom = '8px';

        const lbl = document.createElement('label');
        lbl.textContent = label;
        lbl.style.width = '60px';
        lbl.style.display = 'inline-block';
        lbl.style.fontSize = '11px';
        lbl.style.color = 'var(--ink-2)';
        
        const input = document.createElement('input');
        input.type = type;
        input.className = type === 'number' ? 'num-input' : 'text-input';
        
        // Use first layer's value as representative
        const repLayer = this.layers[0];
        if (repLayer) {
            input.value = isStyle ? (repLayer.style[key] || '') : (repLayer[key] || '');
        }

        row.appendChild(lbl);

        // --- Phase 13: Style Binding Indicator ---
        // If the property is bound to a Style, show an indicator dot.
        if (isStyle && repLayer && repLayer.boundStyles && repLayer.boundStyles[key]) {
            const styleManager = this.appContext.sceneGraph?.styleManager;
            const boundId = repLayer.boundStyles[key];
            const boundStyle = styleManager?.getStyle(boundId);

            const indicator = document.createElement('div');
            indicator.className = 'style-binding-indicator';
            indicator.title = boundStyle ? `Bound to "${boundStyle.name}"` : 'Bound to style';
            indicator.style.cssText = [
                'display: inline-flex',
                'align-items: center',
                'gap: 4px',
                'flex: 1',
                'font-size: 11px',
                'color: var(--ink-1)',
            ].join(';');

            // Colored dot
            const dot = document.createElement('span');
            dot.style.cssText = [
                'display: inline-block',
                'width: 10px',
                'height: 10px',
                'border-radius: 50%',
                `background: ${boundStyle?.type === 'COLOR' ? boundStyle.value : '#8b5cf6'}`,
                'border: 1.5px solid rgba(255,255,255,0.3)',
                'flex-shrink: 0',
            ].join(';');

            const name = document.createElement('span');
            name.textContent = boundStyle ? boundStyle.name : 'Style';
            name.style.flex = '1';

            // Detach button
            const detachBtn = document.createElement('button');
            detachBtn.className = 'btn-icon';
            detachBtn.title = 'Detach from style';
            detachBtn.style.cssText = 'font-size:9px;padding:1px 4px;opacity:0.6';
            detachBtn.textContent = '✕';
            detachBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (repLayer.boundStyles) {
                    delete repLayer.boundStyles[key];
                    repLayer.markRenderDirty();
                    if (this.appContext.evaluationEngine) {
                        this.appContext.evaluationEngine.scheduleUpdate();
                    }
                    // Re-render this provider section
                    this.render();
                }
            });

            indicator.appendChild(dot);
            indicator.appendChild(name);
            indicator.appendChild(detachBtn);
            row.appendChild(indicator);
        } else {
            // Normal editable input
            row.appendChild(input);

            // Binding logic
            let activeCommand = null;

            input.addEventListener('input', (e) => {
                const val = type === 'number' ? parseFloat(e.target.value) : e.target.value;
                const props = isStyle ? { style: { [key]: val } } : { [key]: val };
                
                if (!activeCommand) {
                    const layerIds = this.layers.map(l => l.id);
                    activeCommand = new ChangePropertyCommand(this.appContext.sceneGraph, layerIds, props);
                }
                activeCommand.preview(props);
                
                if (this.appContext.evaluationEngine) {
                    this.appContext.evaluationEngine.scheduleUpdate();
                }
            });

            input.addEventListener('change', (e) => {
                if (activeCommand) {
                    const val = type === 'number' ? parseFloat(e.target.value) : e.target.value;
                    const props = isStyle ? { style: { [key]: val } } : { [key]: val };
                    activeCommand.newProperties = props;
                    activeCommand.execute();
                    this.appContext.commandManager.execute(activeCommand);
                    activeCommand = null;
                }
            });
        }

        return row;
    }
}
