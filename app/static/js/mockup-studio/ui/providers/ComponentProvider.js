/**
 * ComponentProvider.js
 * Phase 14: Inspector panel for Component Instances.
 * Shows when a selected layer is an Instance (has sourceId).
 * Displays: master name, active overrides (with Reset buttons), and a Detach button.
 */
export class ComponentProvider {
    constructor(sceneGraph, componentManager) {
        this.sceneGraph = sceneGraph;
        this.componentManager = componentManager;
        this.instance = null;
        this.element = document.createElement('div');
        this.element.className = 'provider-section component-provider';
    }

    canHandle(layer) {
        return layer && layer.sourceId != null;
    }

    update(layers) {
        // Only show for single-Instance selection
        this.instance = (layers.length === 1 && layers[0].sourceId) ? layers[0] : null;
        this.render();
    }

    render() {
        this.element.innerHTML = '';
        if (!this.instance) return;

        const master = this.sceneGraph.findById(this.instance.sourceId);
        const masterName = master ? master.name : '(unknown)';
        const overrides = this.instance.overrides || {};
        const overrideKeys = Object.keys(overrides);

        // ── Header ──────────────────────────────────────────────────────────
        const header = document.createElement('div');
        header.className = 'provider-header';
        header.innerHTML = `
            <div style="display:flex;align-items:center;gap:6px;">
                <span style="
                    display:inline-block;width:10px;height:10px;
                    border-radius:2px;background:#8b5cf6;flex-shrink:0;
                "></span>
                <span style="font-size:11px;font-weight:600;color:var(--ink-1)">
                    Component: <em style="color:#8b5cf6">${masterName}</em>
                </span>
            </div>
        `;
        this.element.appendChild(header);

        // ── Overrides List ───────────────────────────────────────────────────
        if (overrideKeys.length > 0) {
            const overridesSection = document.createElement('div');
            overridesSection.style.cssText = 'margin-top:6px;';

            const overridesLabel = document.createElement('div');
            overridesLabel.style.cssText = 'font-size:10px;color:var(--ink-2);margin-bottom:4px;text-transform:uppercase;letter-spacing:0.05em;';
            overridesLabel.textContent = 'Overrides';
            overridesSection.appendChild(overridesLabel);

            overrideKeys.forEach(key => {
                const row = document.createElement('div');
                row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;';

                const keyLabel = document.createElement('span');
                keyLabel.style.cssText = 'font-size:11px;color:#f59e0b;font-family:monospace;';
                keyLabel.textContent = key;

                const resetBtn = document.createElement('button');
                resetBtn.className = 'btn-icon';
                resetBtn.style.cssText = 'font-size:9px;padding:1px 5px;color:var(--ink-2);';
                resetBtn.textContent = 'Reset';
                resetBtn.title = `Reset override for "${key}"`;
                resetBtn.addEventListener('click', () => {
                    if (master) {
                        this.componentManager.resetOverride(this.instance, key, master);
                    }
                    this.render();
                });

                row.appendChild(keyLabel);
                row.appendChild(resetBtn);
                overridesSection.appendChild(row);
            });

            // Reset All button
            if (overrideKeys.length > 1) {
                const resetAllRow = document.createElement('div');
                resetAllRow.style.cssText = 'margin-top:4px;text-align:right;';
                const resetAllBtn = document.createElement('button');
                resetAllBtn.className = 'btn-icon';
                resetAllBtn.style.cssText = 'font-size:9px;padding:2px 6px;';
                resetAllBtn.textContent = 'Reset All Overrides';
                resetAllBtn.addEventListener('click', () => {
                    if (master) {
                        [...Object.keys(this.instance.overrides)].forEach(k => {
                            this.componentManager.resetOverride(this.instance, k, master);
                        });
                    }
                    this.render();
                });
                resetAllRow.appendChild(resetAllBtn);
                overridesSection.appendChild(resetAllRow);
            }

            this.element.appendChild(overridesSection);
        } else {
            const noOverrides = document.createElement('div');
            noOverrides.style.cssText = 'font-size:11px;color:var(--ink-3);margin-top:4px;';
            noOverrides.textContent = 'No overrides';
            this.element.appendChild(noOverrides);
        }

        // ── Detach Button ────────────────────────────────────────────────────
        const separator = document.createElement('div');
        separator.style.cssText = 'border-top:1px solid var(--border);margin:8px 0;';
        this.element.appendChild(separator);

        const detachBtn = document.createElement('button');
        detachBtn.className = 'btn-secondary';
        detachBtn.style.cssText = 'width:100%;font-size:11px;padding:4px;';
        detachBtn.textContent = 'Detach Instance';
        detachBtn.title = 'Break link to Master — convert to plain Layer';
        detachBtn.addEventListener('click', () => {
            this.componentManager.detachInstance(this.instance);
            this.element.innerHTML = ''; // Clean up — selection:changed will re-render Inspector
        });
        this.element.appendChild(detachBtn);
    }

    destroy() {
        if (this.element?.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
    }
}
