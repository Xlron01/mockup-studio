import { HConstraint, VConstraint } from './ConstraintTypes.js';

/**
 * ConstraintResolver.js
 * Applies sizing constraints to a child layer when its parent is resized.
 * Pure static logic, no state, no EventBus.
 */
export class ConstraintResolver {
    
    /**
     * @param {Layer} child 
     * @param {object} prevParentBounds { width, height }
     * @param {object} newParentBounds { width, height }
     */
    static resolve(child, prevParentBounds, newParentBounds) {
        if (!child || !child.constraints) return;
        
        const ct = child.constraints;
        const dw = newParentBounds.width - prevParentBounds.width;
        const dh = newParentBounds.height - prevParentBounds.height;
        
        if (dw === 0 && dh === 0) return; // No change in parent size

        let dirty = false;
        
        // --- Horizontal Constraints ---
        if (dw !== 0) {
            const h = ct.horizontal;
            const wRatio = prevParentBounds.width === 0 ? 0 : newParentBounds.width / prevParentBounds.width;

            if (h === HConstraint.LEFT) {
                // Do nothing. Distance from left remains constant.
            } else if (h === HConstraint.RIGHT) {
                // Distance from right remains constant, so x must shift by delta-width
                child.transform.x += dw;
                dirty = true;
            } else if (h === HConstraint.LEFT_RIGHT) {
                // Both distances constant, so width expands by delta-width
                child.width += dw;
                // If using transforms for scale (width property vs transform scale)
                // We assume `width` property holds the intrinsic layout width.
                dirty = true;
            } else if (h === HConstraint.CENTER) {
                // Distance from center remains constant. Shift by half of delta-width.
                child.transform.x += dw / 2;
                dirty = true;
            } else if (h === HConstraint.SCALE) {
                // Position and width scale proportionally
                child.transform.x *= wRatio;
                child.width *= wRatio;
                dirty = true;
            }
        }

        // --- Vertical Constraints ---
        if (dh !== 0) {
            const v = ct.vertical;
            const hRatio = prevParentBounds.height === 0 ? 0 : newParentBounds.height / prevParentBounds.height;

            if (v === VConstraint.TOP) {
                // Do nothing.
            } else if (v === VConstraint.BOTTOM) {
                child.transform.y += dh;
                dirty = true;
            } else if (v === VConstraint.TOP_BOTTOM) {
                child.height += dh;
                dirty = true;
            } else if (v === VConstraint.CENTER) {
                child.transform.y += dh / 2;
                dirty = true;
            } else if (v === VConstraint.SCALE) {
                child.transform.y *= hRatio;
                child.height *= hRatio;
                dirty = true;
            }
        }

        if (dirty) {
            child.markTransformDirty();
        }
    }
}
