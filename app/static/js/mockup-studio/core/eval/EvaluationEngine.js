import { DirtyFlags } from './DirtyFlags.js';
import { ConstraintResolver } from '../constraints/ConstraintResolver.js';
import { AutoLayoutEngine } from '../layout/AutoLayoutEngine.js';

/**
 * EvaluationEngine.js
 * The central pipeline that resolves Dirty Flags (Transforms -> Bounds -> Layout -> Rendering).
 * Prevents redundant calculations and controls the rendering loop.
 */
export class EvaluationEngine {
    constructor(sceneGraph, profiler, renderer = null) {
        this.sceneGraph = sceneGraph;
        this.profiler = profiler;
        this.renderer = renderer; // Optional, will trigger if present
        
        this.updatePending = false;
        
        // Use standard requestAnimationFrame if available, fallback for Node environments
        this.requestFrame = (typeof requestAnimationFrame !== 'undefined') 
            ? requestAnimationFrame.bind(window)
            : (cb) => setTimeout(cb, 16);
    }

    /**
     * Called whenever a component modifies a layer (e.g., moveLayer).
     * Schedules a deferred update.
     */
    scheduleUpdate() {
        if (!this.updatePending) {
            this.updatePending = true;
            this.requestFrame(() => this.update());
        }
    }

    /**
     * The Evaluation Pipeline. Runs synchronously when scheduled.
     */
    update() {
        this.updatePending = false;
        const page = this.sceneGraph.getActivePage();
        if (!page) return;

        const startTime = (typeof performance !== 'undefined') ? performance.now() : Date.now();
        let evaluatedLayers = 0;

        // Phase 11: Transient map for parent bounds during this update cycle
        const prevBoundsMap = new Map();

        // Pass 1: Resolve Transforms & Bounds (Top-Down)
        this._evaluateNode(page, prevBoundsMap);

        // Record metrics
        const endTime = (typeof performance !== 'undefined') ? performance.now() : Date.now();
        this.profiler.recordTime('geometry', endTime - startTime);
        this.profiler.increment('layersEvaluated', evaluatedLayers);

        // Pass 2: Rendering (if configured and any layer is RenderDirty)
        if (this.renderer) {
            const renderStart = (typeof performance !== 'undefined') ? performance.now() : Date.now();
            this.renderer.render(page); // Renderer will internally check RenderDirty
            this.profiler.recordTime('renderer', ((typeof performance !== 'undefined') ? performance.now() : Date.now()) - renderStart);
            this.profiler.increment('renderCalls');
        }
    }

    _evaluateNode(node, prevBoundsMap) {
        // Evaluate constraints BEFORE we clear the parent's dirty flag or recompute anything, 
        // but we actually need the *old* bounds vs the *new* bounds.
        // Wait, if node is Dirty(TRANSFORM), its bounds change. 
        // It's cleaner to handle constraints inside the child loop below, checking parent.

        let oldBounds = null;
        let boundsChanged = false;

        // Only evaluate Layers (not the Page root itself for transforms)
        if (node.isDirty && typeof node.isDirty === 'function') {
            if (node.isDirty(DirtyFlags.TRANSFORM) || node.isDirty(DirtyFlags.BOUNDS)) {
                // Capture old bounds before recomputing
                if (node._cachedWorldBounds) {
                    oldBounds = { width: node.width, height: node.height }; // Layout bounds, not world bounds!
                    // Wait, constraints operate on local width/height changes, not world scaling.
                }
            }

            if (node.isDirty(DirtyFlags.TRANSFORM)) {
                node._recomputeWorldMatrix(this.profiler);
                // Note: Recomputing world matrix naturally invalidates bounds, 
                // but Layer.js markTransformDirty already handles setting Bounds flag.
            }

            if (node.isDirty(DirtyFlags.BOUNDS)) {
                // Here we would recompute _cachedWorldBounds using _cachedWorldMatrix
                // For constraints, we care if the local width/height changed.
                // We assume if BOUNDS is dirty, width/height might have changed.
                boundsChanged = true;
                node.clearDirty(DirtyFlags.BOUNDS);
                this.profiler.increment('boundsUpdated');
            }
        }

        // Store old bounds if they changed, so children can resolve constraints
        if (boundsChanged && oldBounds) {
             prevBoundsMap.set(node.id, oldBounds);
        }

        // Traverse children
        if (node.children) {
            const isAutoLayout = node.layout && node.layout.layoutMode !== 'NONE';

            for (const child of node.children) {
                // Phase 11/12: Apply constraints if parent bounds changed AND parent is not AutoLayout
                // AutoLayout completely overrides manual positioning and constraints.
                if (boundsChanged && oldBounds && !isAutoLayout) {
                    const newBounds = { width: node.width, height: node.height };
                    ConstraintResolver.resolve(child, oldBounds, newBounds);
                }
                
                this._evaluateNode(child, prevBoundsMap);
            }

            // Phase 12: BOTTOM-UP Auto Layout resolution
            // If the node is an AutoLayout container, and it needs layout recalculation
            if (isAutoLayout) {
                // We resolve layout if LAYOUT flag is dirty OR if bounds changed (to re-run alignments)
                // Actually, if we just run it when LAYOUT is dirty, it's safer. But wait, if bounds change via ResizingState,
                // that doesn't set LAYOUT dirty by default. Resizing sets bounds dirty.
                // We can run it if LAYOUT or BOUNDS is dirty.
                if (node.isDirty(DirtyFlags.LAYOUT) || boundsChanged) {
                    const childBoundsChanged = AutoLayoutEngine.resolve(node);
                    node.clearDirty(DirtyFlags.LAYOUT);
                    
                    // If AutoLayout modified the container's width/height (HUG contents),
                    // we need to record this because its parent might need to react!
                    // Since we are running bottom-up, its parent's _evaluateNode is currently paused at `this._evaluateNode(child)`.
                    // When the parent resumes, it doesn't automatically know this child changed bounds unless we set a flag.
                    if (childBoundsChanged) {
                        node.setDirty(DirtyFlags.BOUNDS, false, true); // this signals the parent that bounds changed
                        // Parent's top-down pass already happened, so parent constraints/layout won't run this frame unless we are careful.
                        // Actually, setDirty(..., true) marks the parent BOUNDS dirty, which will be caught in the NEXT frame.
                        // This means HUG updates might take an extra frame to propagate up multiple levels.
                        // For a mockup tool running at 60fps, 1 frame delay per depth level is acceptable and prevents infinite loops.
                        this.scheduleUpdate();
                    }
                }
            }
        }
    }
}
