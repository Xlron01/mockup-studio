/**
 * SceneGraphTraversal.js
 * DocumentWalker utility for efficient tree queries without tight coupling.
 */
import { Layer } from './Layer.js';
import { Page } from './Page.js';

export class SceneGraphTraversal {
    
    /**
     * Find a node by ID starting from a root node.
     */
    static findById(root, id) {
        if (root.id === id) return root;
        if (root.children) {
            for (const child of root.children) {
                const found = this.findById(child, id);
                if (found) return found;
            }
        }
        return null;
    }

    /**
     * Find the direct parent of a node by its ID.
     */
    static findParentOf(root, id, parent = null) {
        if (root.id === id) return parent;
        if (root.children) {
            for (const child of root.children) {
                const found = this.findParentOf(child, id, root);
                if (found !== undefined) return found;
            }
        }
        return undefined; // not found in this branch
    }

    /**
     * Get all descendants of a node.
     */
    static findDescendants(root) {
        let descendants = [];
        if (root.children) {
            for (const child of root.children) {
                descendants.push(child);
                descendants = descendants.concat(this.findDescendants(child));
            }
        }
        return descendants;
    }

    /**
     * Return all layers that are visible (meaning the layer and all its ancestors are visible).
     */
    static findVisibleLayers(root, isParentVisible = true) {
        const visibleLayers = [];
        const selfVisible = isParentVisible && (root.visible !== false); // Pages might not have 'visible' flag
        
        if (root instanceof Layer && selfVisible) {
            visibleLayers.push(root);
        }

        if (root.children) {
            for (const child of root.children) {
                visibleLayers.push(...this.findVisibleLayers(child, selfVisible));
            }
        }
        
        return visibleLayers;
    }
}
