import { PrototypeTrigger, PrototypeAction } from './PrototypeLink.js';
import { PrototypeAnimator } from './PrototypeAnimator.js';

/**
 * PrototypeEngine.js
 * Phase 15: Handles Prototype logic in Preview Mode.
 */
export class PrototypeEngine {
    constructor(sceneGraph, interactionManager, renderer) {
        this.sceneGraph = sceneGraph;
        this.interactionManager = interactionManager;
        this.renderer = renderer;
        this.animator = new PrototypeAnimator(sceneGraph, renderer);
        
        this.isActive = false;
        this.historyStack = []; // for BACK action
        
        // This temporarily overrides SceneGraph's active page/frame in Preview mode
        this.activePreviewFrameId = null; 
    }

    enter() {
        if (this.isActive) return;
        this.isActive = true;

        // Safely disable InteractionManager
        this.interactionManager.forceTransitionTo('Idle');
        this.interactionManager.disable();

        // Start from first frame if none active
        const page = this.sceneGraph.getActivePage();
        if (page && page.children && page.children.length > 0) {
            // Find first FrameLayer
            const firstFrame = page.children.find(l => l.type === 'FrameLayer');
            if (firstFrame) {
                this.activePreviewFrameId = firstFrame.id;
            }
        }
        
        this.historyStack = [];
        this.renderer.render(); // Request initial render in Preview Mode
    }

    exit() {
        if (!this.isActive) return;
        this.isActive = false;
        this.activePreviewFrameId = null;
        this.historyStack = [];

        // Re-enable InteractionManager
        this.interactionManager.enable();
        this.renderer.render();
    }

    handlePointer(event) {
        if (!this.isActive || this.animator.isAnimating) return;

        if (event.type === 'pointerdown') {
            this._handleClick(event.worldX, event.worldY);
        }
    }

    _handleClick(worldX, worldY) {
        if (!this.activePreviewFrameId) return;

        const activeFrame = this.sceneGraph.findById(this.activePreviewFrameId);
        if (!activeFrame) return;

        // Perform hit test only within the active frame
        const hitLayer = this._hitTest(activeFrame, worldX, worldY);
        if (!hitLayer) return;

        // Traverse up from hitLayer to find a matching trigger
        let current = hitLayer;
        while (current) {
            if (current.prototypeLinks && current.prototypeLinks.length > 0) {
                const link = current.prototypeLinks.find(l => l.trigger === PrototypeTrigger.ON_CLICK);
                if (link) {
                    this._executeLink(link);
                    return; // Stop at first handled link
                }
            }
            if (current.id === this.activePreviewFrameId) break; // Stop at active frame
            current = current.parent;
        }
    }

    _hitTest(node, x, y) {
        // Very basic hit test relying on SceneGraph/Renderer bounding boxes.
        // In reality, this should reuse the existing HitTestEngine, but constrained to the active frame.
        // For Phase 15 we assume hit testing logic is accessible or we approximate it using _cachedWorldBounds.
        let hit = null;
        if (node.children) {
            for (let i = node.children.length - 1; i >= 0; i--) {
                const childHit = this._hitTest(node.children[i], x, y);
                if (childHit) return childHit;
            }
        }

        const b = node._cachedWorldBounds;
        if (b && x >= b.minX && x <= b.maxX && y >= b.minY && y <= b.maxY) {
            return node;
        }

        return null;
    }

    _executeLink(link) {
        if (link.action === PrototypeAction.NAVIGATE) {
            if (!link.destinationFrameId) return;
            
            this.historyStack.push(this.activePreviewFrameId);
            
            this.animator.animate(
                this.activePreviewFrameId,
                link.destinationFrameId,
                link.animation,
                link.animationDuration,
                () => {
                    this.activePreviewFrameId = link.destinationFrameId;
                }
            );
        } else if (link.action === PrototypeAction.BACK) {
            if (this.historyStack.length === 0) return;
            
            const prevFrameId = this.historyStack.pop();
            this.animator.animate(
                this.activePreviewFrameId,
                prevFrameId,
                link.animation,
                link.animationDuration,
                () => {
                    this.activePreviewFrameId = prevFrameId;
                }
            );
        }
    }
}
