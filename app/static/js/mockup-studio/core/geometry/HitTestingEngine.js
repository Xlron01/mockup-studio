import { SceneGraphTraversal } from '../document/SceneGraphTraversal.js';
import { Vector2 } from '../math/Vector2.js';
import { Layer } from '../document/Layer.js';

/**
 * HitTestingEngine.js
 * Responsible for finding which layer exists at a specific World Coordinate.
 */
export class HitTestingEngine {
    
    /**
     * Hit tests a specific world point against the project hierarchy.
     * Starts from the top-most (last rendered) items to mimic Z-Index.
     * @param {Page} page - The current page to hit test against
     * @param {Vector2} worldPoint - The point in world space
     * @param {Object} options - { ignoreLocked: true, ignoreHidden: true }
     * @returns {Layer|null} - The layer that was hit, or null
     */
    static hitTestPoint(page, worldPoint, options = { ignoreLocked: true, ignoreHidden: true }) {
        // Collect all visible descendants first if needed, 
        // but it's more efficient to do a reverse depth-first search.
        const hitLayer = this._hitTestRecursive(page, worldPoint, options);
        return hitLayer;
    }

    static _hitTestRecursive(node, worldPoint, options) {
        if (options.ignoreHidden && node.visible === false) return null;
        if (options.ignoreLocked && node.locked === true) return null;

        // Traverse children in reverse order (top to bottom z-index)
        if (node.children) {
            for (let i = node.children.length - 1; i >= 0; i--) {
                const childHit = this._hitTestRecursive(node.children[i], worldPoint, options);
                if (childHit) return childHit;
            }
        }

        // Check if the current node itself is hit
        if (node instanceof Layer) {
            const worldMatrix = node.getWorldMatrix();
            const invertedMatrix = worldMatrix.invert();

            if (!invertedMatrix) return null; // Singularity

            // Transform the world point into the layer's local space
            const localPoint = invertedMatrix.transformPoint(worldPoint);
            const localBounds = node.getLocalBounds();

            if (localBounds.containsPoint(localPoint)) {
                return node;
            }
        }

        return null;
    }
}
