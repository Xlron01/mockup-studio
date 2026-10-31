import { PrototypeLink, PrototypeTrigger, PrototypeAction, PrototypeAnimation } from '../../core/prototype/PrototypeLink.js';
import { AddPrototypeLinkCommand } from '../../core/history/commands/AddPrototypeLinkCommand.js';
import { RemovePrototypeLinkCommand } from '../../core/history/commands/RemovePrototypeLinkCommand.js';

/**
 * PrototypeProvider.js
 * Phase 15: Inspector UI for managing Prototype links.
 * Visible only when AppContext.mode === 'prototype'.
 */
export class PrototypeProvider {
    constructor(appContext, container) {
        this.appContext = appContext;
        this.container = container;
        this.layers = [];
        this.element = document.createElement('div');
        this.element.className = 'provider-section prototype-provider';
    }

    update(layers) {
        this.layers = layers;
        this.render();
    }

    render() {
        this.element.innerHTML = '';
        if (this.layers.length !== 1) {
            const msg = document.createElement('div');
            msg.style.cssText = 'padding:10px;color:var(--ink-3);font-size:11px;text-align:center;';
            msg.textContent = this.layers.length === 0 ? 'Select a layer to add interactions' : 'Select a single layer for interactions';
            this.element.appendChild(msg);
            return;
        }

        const layer = this.layers[0];
        
        // Header
        const header = document.createElement('div');
        header.className = 'provider-header';
        header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;';
        const title = document.createElement('div');
        title.className = 'provider-title';
        title.textContent = 'Interactions';
        
        const addBtn = document.createElement('button');
        addBtn.className = 'btn-icon';
        addBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 12 12"><path d="M5.5 5.5V1H6.5V5.5H11V6.5H6.5V11H5.5V6.5H1V5.5H5.5Z" fill="currentColor"/></svg>`;
        addBtn.addEventListener('click', () => {
            const link = new PrototypeLink({ sourceLayerId: layer.id });
            const cmd = new AddPrototypeLinkCommand(layer, link);
            this.appContext.history.execute(cmd);
            this.render(); // Re-render UI
            this.appContext.eventBus.emit('selection:changed', this.layers); // To update other parts if needed
        });
        
        header.appendChild(title);
        header.appendChild(addBtn);
        this.element.appendChild(header);

        // List interactions
        const links = layer.prototypeLinks || [];
        if (links.length === 0) {
            const empty = document.createElement('div');
            empty.style.cssText = 'padding:10px 0;color:var(--ink-3);font-size:11px;text-align:center;';
            empty.textContent = 'No interactions';
            this.element.appendChild(empty);
            return;
        }

        links.forEach((link, idx) => {
            const linkEl = document.createElement('div');
            linkEl.style.cssText = 'border:1px solid var(--border);border-radius:4px;padding:8px;margin-top:8px;background:var(--paper-1);';

            // Trigger & Delete row
            const topRow = document.createElement('div');
            topRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;';
            
            const triggerSel = this._createSelect(Object.values(PrototypeTrigger), link.trigger, (val) => {
                link.trigger = val; // In a real app this would be a command
            });
            triggerSel.style.flex = '1';

            const delBtn = document.createElement('button');
            delBtn.className = 'btn-icon';
            delBtn.innerHTML = `×`;
            delBtn.style.cssText = 'margin-left:4px;color:red;';
            delBtn.addEventListener('click', () => {
                const cmd = new RemovePrototypeLinkCommand(layer, link);
                this.appContext.history.execute(cmd);
                this.render();
            });

            topRow.appendChild(triggerSel);
            topRow.appendChild(delBtn);
            linkEl.appendChild(topRow);

            // Action
            const actionRow = document.createElement('div');
            actionRow.style.cssText = 'display:flex;align-items:center;gap:4px;margin-bottom:6px;';
            const actionLabel = document.createElement('div');
            actionLabel.style.cssText = 'font-size:10px;color:var(--ink-2);width:50px;';
            actionLabel.textContent = 'Action';
            const actionSel = this._createSelect(Object.values(PrototypeAction), link.action, (val) => {
                link.action = val;
                this.render(); // Re-render to show/hide destination field
            });
            actionSel.style.flex = '1';
            actionRow.appendChild(actionLabel);
            actionRow.appendChild(actionSel);
            linkEl.appendChild(actionRow);

            // Destination (only if Navigate or Overlay)
            if (link.action === PrototypeAction.NAVIGATE || link.action === PrototypeAction.OVERLAY) {
                const destRow = document.createElement('div');
                destRow.style.cssText = 'display:flex;align-items:center;gap:4px;margin-bottom:6px;';
                const destLabel = document.createElement('div');
                destLabel.style.cssText = 'font-size:10px;color:var(--ink-2);width:50px;';
                destLabel.textContent = 'Dest';
                
                // Collect frames for destination options
                const frames = this._getAvailableFrames();
                const frameOptions = frames.map(f => ({ value: f.id, label: f.name }));
                
                const destSel = this._createCustomSelect(frameOptions, link.destinationFrameId || '', (val) => {
                    link.destinationFrameId = val;
                });
                destSel.style.flex = '1';
                destRow.appendChild(destLabel);
                destRow.appendChild(destSel);
                linkEl.appendChild(destRow);
            }

            // Animation
            const animRow = document.createElement('div');
            animRow.style.cssText = 'display:flex;align-items:center;gap:4px;';
            const animLabel = document.createElement('div');
            animLabel.style.cssText = 'font-size:10px;color:var(--ink-2);width:50px;';
            animLabel.textContent = 'Anim';
            const animSel = this._createSelect(Object.values(PrototypeAnimation), link.animation, (val) => {
                link.animation = val;
            });
            animSel.style.flex = '1';
            animRow.appendChild(animLabel);
            animRow.appendChild(animSel);
            linkEl.appendChild(animRow);

            this.element.appendChild(linkEl);
        });
    }

    _getAvailableFrames() {
        const page = this.appContext.sceneGraph?.getActivePage();
        if (!page || !page.children) return [];
        return page.children.filter(l => l.type === 'FrameLayer');
    }

    _createSelect(options, currentVal, onChange) {
        const sel = document.createElement('select');
        sel.className = 'control-input';
        sel.style.cssText = 'font-size:11px;padding:2px 4px;height:20px;';
        options.forEach(opt => {
            const o = document.createElement('option');
            o.value = opt;
            o.textContent = opt;
            if (opt === currentVal) o.selected = true;
            sel.appendChild(o);
        });
        sel.addEventListener('change', (e) => onChange(e.target.value));
        return sel;
    }

    _createCustomSelect(options, currentVal, onChange) {
        const sel = document.createElement('select');
        sel.className = 'control-input';
        sel.style.cssText = 'font-size:11px;padding:2px 4px;height:20px;';
        
        const defaultOpt = document.createElement('option');
        defaultOpt.value = '';
        defaultOpt.textContent = 'None';
        if (!currentVal) defaultOpt.selected = true;
        sel.appendChild(defaultOpt);

        options.forEach(opt => {
            const o = document.createElement('option');
            o.value = opt.value;
            o.textContent = opt.label;
            if (opt.value === currentVal) o.selected = true;
            sel.appendChild(o);
        });
        sel.addEventListener('change', (e) => onChange(e.target.value));
        return sel;
    }

    destroy() {
        if (this.element?.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
    }
}
