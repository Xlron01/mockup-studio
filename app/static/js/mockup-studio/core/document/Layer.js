import { Transform } from '../math/Transform.js';
import { Rect } from '../math/Rect.js';
import { Matrix3 } from '../math/Matrix3.js';
import { DirtyFlags } from '../eval/DirtyFlags.js';

/**
 * Layer.js
 * Represents an object in the document (Frame, Rect, Text, etc.)
 */
export class Layer {
    constructor(id = crypto.randomUUID(), type = 'layer', name = 'Layer') {
        this.id = id;
        this.type = type;
        this.name = name;
        this.children = [];
        this.parent = null;

        // Visual / Geometric properties (STRICT SEPARATION RULE)
        this.transform = new Transform();
        this.width = 100;
        this.height = 100;
        
        // CSS-equivalent Style Properties (MUST NOT mix with Geometry)
        this.style = {
            opacity: 1,
            mixBlendMode: 'normal'
            // Subclasses will add fills, strokes, fonts, etc.
        };

        // Layout constraints (how to react when parent resizes)
        this.constraints = {
            horizontal: 'LEFT',
            vertical: 'TOP'
        };

        // Auto Layout & Constraints (Using CSS Flexbox terminology)
        this.layout = {
            layoutMode: 'NONE', // 'HORIZONTAL', 'VERTICAL', 'NONE'
            primaryAxisSizing: 'FIXED', // 'FIXED', 'HUG'
            counterAxisSizing: 'FIXED', // 'FIXED', 'HUG'
            primaryAxisAlignItems: 'FLEX_START', // 'FLEX_START', 'CENTER', 'FLEX_END', 'SPACE_BETWEEN'
            counterAxisAlignItems: 'FLEX_START', // 'FLEX_START', 'CENTER', 'FLEX_END'
            itemSpacing: 0,
            padding: { top: 0, right: 0, bottom: 0, left: 0 }
        };
        
        // Phase 13: Design System Bindings
        this.boundStyles = {}; // e.g. { fill: 'style-id-1', stroke: 'style-id-2' }

        // Phase 14: Component System
        this.isComponent = false; // True if this is a Master Component
        this.sourceId = null;     // If this is an Instance, points to the Master's ID
        this.overrides = {};      // Overridden props: { 'style.fill': '#FF0000', 'width': 200 }

        // Phase 15: Prototype Interactions
        this.prototypeLinks = []; // Array of PrototypeLink objects attached to this layer

        // Visibility and locking
        this.visible = true;
        this.locked = false;

        // Evaluation & Caching System
        this._dirtyFlags = DirtyFlags.TRANSFORM | DirtyFlags.BOUNDS | DirtyFlags.RENDER;
        this._cachedWorldMatrix = Matrix3.identity();
        this._cachedWorldBounds = new Rect();
    }

    /**
     * Set a dirty flag and optionally propagate up/down.
     */
    setDirty(flag, propagateToChildren = false, propagateToParent = false) {
        this._dirtyFlags |= flag;
        
        if (propagateToChildren && this.children) {
            for (const child of this.children) {
                child.setDirty(flag, true, false); // propagate down
            }
        }

        if (propagateToParent && this.parent) {
            // Usually if a child moves, parent bounds might change depending on auto-layout rules.
            // For now, mark parent BOUNDS dirty if child bounds change.
            if (flag === DirtyFlags.BOUNDS) {
                this.parent.setDirty(DirtyFlags.BOUNDS, false, true);
            }
        }
    }

    isDirty(flag) {
        return (this._dirtyFlags & flag) === flag;
    }

    clearDirty(flag) {
        this._dirtyFlags &= ~flag;
    }

    /**
     * Mark transform dirty. Automatically soils bounds and cascades.
     */
    markTransformDirty() {
        this.setDirty(DirtyFlags.TRANSFORM, true, false); // If parent moves, children world matrices are dirty
        this.setDirty(DirtyFlags.BOUNDS, true, true);     // If moving, bounds change for self, children, and parent
        this.setDirty(DirtyFlags.RENDER, false, false);   // Needs re-render
    }

    markRenderDirty() {
        this.setDirty(DirtyFlags.RENDER, false, false);
    }

    /**
     * Mark layout dirty. Propagates up to parent because children moving/resizing affects parent layout.
     */
    markLayoutDirty() {
        this.setDirty(DirtyFlags.LAYOUT, false, true); // Propagate to parent
    }

    /**
     * Phase 13: Resolves a style property by checking boundStyles first.
     */
    getResolvedStyle(prop, styleManager) {
        if (this.boundStyles && this.boundStyles[prop] && styleManager) {
            const style = styleManager.getStyle(this.boundStyles[prop]);
            if (style) {
                return style.value;
            }
        }
        return this.style[prop];
    }

    /**
     * Gets the current World Matrix. Does NOT calculate it. 
     * Relies on the EvaluationEngine to have populated `_cachedWorldMatrix`.
     */
    getWorldMatrix() {
        return this._cachedWorldMatrix;
    }

    /**
     * Recomputes World Matrix. Called exclusively by EvaluationEngine.
     */
    _recomputeWorldMatrix(profiler = null) {
        let matrix = this.transform.getMatrix();
        if (this.parent && this.parent instanceof Layer) {
            const parentMatrix = this.parent.getWorldMatrix(); // Parent is evaluated first
            matrix = parentMatrix.multiply(matrix);
        }
        this._cachedWorldMatrix = matrix;
        this.clearDirty(DirtyFlags.TRANSFORM);
        if (profiler) profiler.increment('matricesUpdated');
    }

    /**
     * Gets the cached World Bounds. 
     */
    getWorldBounds() {
        return this._cachedWorldBounds;
    }

    /**
     * Get the local Axis-Aligned Bounding Box (ignoring rotation)
     */
    getLocalBounds() {
        return new Rect(0, 0, this.width, this.height);
    }

    addChild(layer) {
        if (layer.parent) {
            layer.parent.removeChild(layer);
        }
        this.children.push(layer);
        layer.parent = this;
    }

    removeChild(layer) {
        const index = this.children.indexOf(layer);
        if (index !== -1) {
            this.children.splice(index, 1);
            layer.parent = null;
        }
    }
}
