import { ChangePropertyCommand } from '../../core/commands/ChangePropertyCommand.js';

export class AutoLayoutProvider {
    canHandle(selection, sceneGraph) {
        const ids = selection.getSelectedIds();
        if (ids.length !== 1) return false;
        
        const layer = sceneGraph.findById(ids[0]);
        // Usually Auto Layout is only for FrameLayers, but we can allow it on anything with children
        // In our case, let's allow it on FrameLayer specifically
        return layer && layer.type === 'FrameLayer';
    }

    render(container, context) {
        const ids = context.selection.getSelectedIds();
        const layer = context.sceneGraph.findById(ids[0]);
        if (!layer || !layer.layout) return;

        const isAL = layer.layout.layoutMode !== 'NONE';

        container.innerHTML = `
            <div class="inspector-section">
                <div class="inspector-section-header">
                    <h3>Auto Layout</h3>
                    <button id="al-toggle" class="icon-btn">${isAL ? '−' : '+'}</button>
                </div>
                ${isAL ? `
                <div class="inspector-row">
                    <label>Direction</label>
                    <select id="al-direction" class="prop-input">
                        <option value="HORIZONTAL" ${layer.layout.layoutMode === 'HORIZONTAL' ? 'selected' : ''}>Horizontal</option>
                        <option value="VERTICAL" ${layer.layout.layoutMode === 'VERTICAL' ? 'selected' : ''}>Vertical</option>
                    </select>
                </div>
                <div class="inspector-row">
                    <label>Spacing</label>
                    <input type="number" id="al-spacing" class="prop-input" value="${layer.layout.itemSpacing}">
                </div>
                <div class="inspector-row">
                    <label>Padding (L/R/T/B)</label>
                    <div style="display:flex; gap:4px">
                        <input type="number" id="al-pl" class="prop-input" style="width:25%" value="${layer.layout.padding.left}">
                        <input type="number" id="al-pr" class="prop-input" style="width:25%" value="${layer.layout.padding.right}">
                        <input type="number" id="al-pt" class="prop-input" style="width:25%" value="${layer.layout.padding.top}">
                        <input type="number" id="al-pb" class="prop-input" style="width:25%" value="${layer.layout.padding.bottom}">
                    </div>
                </div>
                <div class="inspector-row">
                    <label>Width Sizing</label>
                    <select id="al-w-sizing" class="prop-input">
                        <option value="FIXED" ${layer.layout.primaryAxisSizing === 'FIXED' && layer.layout.layoutMode === 'HORIZONTAL' || layer.layout.counterAxisSizing === 'FIXED' && layer.layout.layoutMode === 'VERTICAL' ? 'selected' : ''}>Fixed</option>
                        <option value="HUG" ${layer.layout.primaryAxisSizing === 'HUG' && layer.layout.layoutMode === 'HORIZONTAL' || layer.layout.counterAxisSizing === 'HUG' && layer.layout.layoutMode === 'VERTICAL' ? 'selected' : ''}>Hug Contents</option>
                    </select>
                </div>
                <div class="inspector-row">
                    <label>Height Sizing</label>
                    <select id="al-h-sizing" class="prop-input">
                        <option value="FIXED" ${layer.layout.counterAxisSizing === 'FIXED' && layer.layout.layoutMode === 'HORIZONTAL' || layer.layout.primaryAxisSizing === 'FIXED' && layer.layout.layoutMode === 'VERTICAL' ? 'selected' : ''}>Fixed</option>
                        <option value="HUG" ${layer.layout.counterAxisSizing === 'HUG' && layer.layout.layoutMode === 'HORIZONTAL' || layer.layout.primaryAxisSizing === 'HUG' && layer.layout.layoutMode === 'VERTICAL' ? 'selected' : ''}>Hug Contents</option>
                    </select>
                </div>
                <div class="inspector-row">
                    <label>Align (Primary)</label>
                    <select id="al-align-main" class="prop-input">
                        <option value="FLEX_START" ${layer.layout.primaryAxisAlignItems === 'FLEX_START' ? 'selected' : ''}>Start</option>
                        <option value="CENTER" ${layer.layout.primaryAxisAlignItems === 'CENTER' ? 'selected' : ''}>Center</option>
                        <option value="FLEX_END" ${layer.layout.primaryAxisAlignItems === 'FLEX_END' ? 'selected' : ''}>End</option>
                        <option value="SPACE_BETWEEN" ${layer.layout.primaryAxisAlignItems === 'SPACE_BETWEEN' ? 'selected' : ''}>Space Between</option>
                    </select>
                </div>
                <div class="inspector-row">
                    <label>Align (Cross)</label>
                    <select id="al-align-cross" class="prop-input">
                        <option value="FLEX_START" ${layer.layout.counterAxisAlignItems === 'FLEX_START' ? 'selected' : ''}>Start</option>
                        <option value="CENTER" ${layer.layout.counterAxisAlignItems === 'CENTER' ? 'selected' : ''}>Center</option>
                        <option value="FLEX_END" ${layer.layout.counterAxisAlignItems === 'FLEX_END' ? 'selected' : ''}>End</option>
                    </select>
                </div>
                ` : ''}
            </div>
        `;

        const btnToggle = container.querySelector('#al-toggle');
        btnToggle.addEventListener('click', () => {
            const newLayout = { ...layer.layout };
            newLayout.layoutMode = isAL ? 'NONE' : 'HORIZONTAL';
            if (!isAL) {
                newLayout.primaryAxisSizing = 'HUG';
                newLayout.counterAxisSizing = 'HUG';
            }
            this._dispatch(context, layer.id, layer.layout, newLayout);
        });

        if (isAL) {
            container.querySelector('#al-direction').addEventListener('change', (e) => this._updateLayout(context, layer, { layoutMode: e.target.value }));
            container.querySelector('#al-spacing').addEventListener('change', (e) => this._updateLayout(context, layer, { itemSpacing: parseFloat(e.target.value) || 0 }));
            
            const updatePadding = () => {
                const p = {
                    left: parseFloat(container.querySelector('#al-pl').value) || 0,
                    right: parseFloat(container.querySelector('#al-pr').value) || 0,
                    top: parseFloat(container.querySelector('#al-pt').value) || 0,
                    bottom: parseFloat(container.querySelector('#al-pb').value) || 0
                };
                this._updateLayout(context, layer, { padding: p });
            };
            container.querySelector('#al-pl').addEventListener('change', updatePadding);
            container.querySelector('#al-pr').addEventListener('change', updatePadding);
            container.querySelector('#al-pt').addEventListener('change', updatePadding);
            container.querySelector('#al-pb').addEventListener('change', updatePadding);

            container.querySelector('#al-w-sizing').addEventListener('change', (e) => {
                const val = e.target.value;
                const isHoriz = layer.layout.layoutMode === 'HORIZONTAL';
                this._updateLayout(context, layer, {
                    primaryAxisSizing: isHoriz ? val : layer.layout.primaryAxisSizing,
                    counterAxisSizing: !isHoriz ? val : layer.layout.counterAxisSizing
                });
            });

            container.querySelector('#al-h-sizing').addEventListener('change', (e) => {
                const val = e.target.value;
                const isHoriz = layer.layout.layoutMode === 'HORIZONTAL';
                this._updateLayout(context, layer, {
                    counterAxisSizing: isHoriz ? val : layer.layout.counterAxisSizing,
                    primaryAxisSizing: !isHoriz ? val : layer.layout.primaryAxisSizing
                });
            });

            container.querySelector('#al-align-main').addEventListener('change', (e) => this._updateLayout(context, layer, { primaryAxisAlignItems: e.target.value }));
            container.querySelector('#al-align-cross').addEventListener('change', (e) => this._updateLayout(context, layer, { counterAxisAlignItems: e.target.value }));
        }
    }

    _updateLayout(context, layer, updates) {
        const newLayout = { ...layer.layout, ...updates };
        this._dispatch(context, layer.id, layer.layout, newLayout);
    }

    _dispatch(context, layerId, oldLayout, newLayout) {
        const cmd = new ChangePropertyCommand(layerId, 'layout', oldLayout, newLayout);
        context.commandManager.push(cmd);
        
        const layer = context.sceneGraph.findById(layerId);
        if (layer) {
            layer.markLayoutDirty();
            context.evaluationEngine.scheduleUpdate();
        }
    }
}
