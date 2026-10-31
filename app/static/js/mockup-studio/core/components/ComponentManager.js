/**
 * ComponentManager.js
 * Phase 14: Manages the Master Component / Instance lifecycle.
 *
 * Responsibilities:
 *  - makeComponent(layer)          → marks a Layer as a Master Component
 *  - createInstance(master)        → deep-clones properties into a new Instance Layer
 *  - syncInstance(instance, master)→ applies Master props to Instance, respecting overrides
 *  - detachInstance(instance)      → breaks the link, converts Instance to plain Layer
 */
import { Layer } from '../document/Layer.js';

export class ComponentManager {
    constructor(eventBus) {
        this.eventBus = eventBus;
    }

    // ─── Make Component ──────────────────────────────────────────────────────

    makeComponent(layer) {
        layer.isComponent = true;
        this.eventBus?.emit('component:made', layer);
    }

    unmakeComponent(layer) {
        layer.isComponent = false;
        this.eventBus?.emit('component:changed', { masterId: layer.id });
    }

    // ─── Create Instance ─────────────────────────────────────────────────────

    /**
     * Creates a new Instance Layer from a Master.
     * Atomic unit: only top-level properties are cloned (no children hierarchy).
     */
    createInstance(master) {
        const instance = new Layer(crypto.randomUUID(), master.type, `${master.name} (Instance)`);

        // Copy geometric properties
        instance.width = master.width;
        instance.height = master.height;
        instance.transform.x = master.transform.x + 20; // Offset so it doesn't overlap
        instance.transform.y = master.transform.y + 20;

        // Deep-copy style properties
        instance.style = JSON.parse(JSON.stringify(master.style));

        // Copy layout and constraints
        instance.layout = JSON.parse(JSON.stringify(master.layout));
        instance.constraints = JSON.parse(JSON.stringify(master.constraints));

        // Copy content for text layers
        if (master.content !== undefined) instance.content = master.content;
        if (master.shapeType !== undefined) instance.shapeType = master.shapeType;

        // Link back to Master
        instance.sourceId = master.id;
        instance.overrides = {};

        return instance;
    }

    // ─── Sync Instance ───────────────────────────────────────────────────────

    /**
     * Syncs a Master's properties onto an Instance, skipping overridden properties.
     * After syncing, marks the entire subtree as render dirty (per user's architectural note).
     */
    syncInstance(instance, master) {
        // --- Sync top-level numeric/string props ---
        const topLevelProps = ['width', 'height', 'content', 'shapeType'];
        for (const prop of topLevelProps) {
            if (master[prop] !== undefined && !instance.overrides.hasOwnProperty(prop)) {
                instance[prop] = master[prop];
            }
        }

        // --- Sync style props ---
        if (master.style) {
            for (const [key, val] of Object.entries(master.style)) {
                const overrideKey = `style.${key}`;
                if (!instance.overrides.hasOwnProperty(overrideKey)) {
                    instance.style[key] = val;
                }
            }
        }

        // --- Mark render dirty on the instance subtree ---
        // (propagateToChildren = true handles nested instances per architectural note)
        instance.setDirty(instance.constructor._DirtyFlags?.RENDER ?? 8, true, false);
    }

    // ─── Detach Instance ─────────────────────────────────────────────────────

    /**
     * Breaks the link between an Instance and its Master.
     * Converts the Instance back to a plain, independent Layer.
     */
    detachInstance(instance) {
        instance.sourceId = null;
        instance.overrides = {};
        instance.name = instance.name.replace(' (Instance)', '');
        this.eventBus?.emit('component:detached', instance);
    }

    // ─── Override Registration ───────────────────────────────────────────────

    /**
     * Registers an override for a given property key (dot-notation).
     * Called by ChangePropertyCommand when it detects a layer with sourceId.
     */
    registerOverride(instance, dotKey, value) {
        instance.overrides[dotKey] = value;
    }

    /**
     * Resets a specific override, re-applying the Master value.
     */
    resetOverride(instance, dotKey, master) {
        delete instance.overrides[dotKey];
        // Re-apply just this prop from master
        const parts = dotKey.split('.');
        if (parts.length === 1) {
            if (master[parts[0]] !== undefined) instance[parts[0]] = master[parts[0]];
        } else if (parts[0] === 'style') {
            instance.style[parts[1]] = master.style[parts[1]];
        }
        instance.setDirty(8 /* RENDER */, true, false);
    }
}
