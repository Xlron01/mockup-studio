export class AutoLayoutEngine {
    /**
     * Resolves layout for a single container.
     * Positions children based on layout mode, and adjusts container size if HUG.
     * Returns true if container bounds changed, false otherwise.
     */
    static resolve(container) {
        if (!container.layout || container.layout.layoutMode === 'NONE') return false;
        if (!container.children || container.children.length === 0) {
            // Empty container HUG logic
            let boundsChanged = false;
            const pad = container.layout.padding || { top: 0, right: 0, bottom: 0, left: 0 };
            
            const newW = container.layout.primaryAxisSizing === 'HUG' && container.layout.layoutMode === 'HORIZONTAL' ? pad.left + pad.right :
                         container.layout.counterAxisSizing === 'HUG' && container.layout.layoutMode === 'VERTICAL' ? pad.left + pad.right :
                         container.width;

            const newH = container.layout.primaryAxisSizing === 'HUG' && container.layout.layoutMode === 'VERTICAL' ? pad.top + pad.bottom :
                         container.layout.counterAxisSizing === 'HUG' && container.layout.layoutMode === 'HORIZONTAL' ? pad.top + pad.bottom :
                         container.height;

            if (newW !== container.width || newH !== container.height) {
                container.width = newW;
                container.height = newH;
                boundsChanged = true;
            }
            return boundsChanged;
        }

        const layout = container.layout;
        const isHorizontal = layout.layoutMode === 'HORIZONTAL';
        const padding = layout.padding || { top: 0, right: 0, bottom: 0, left: 0 };
        const spacing = layout.itemSpacing || 0;

        const children = container.children.filter(c => c.visible !== false);
        if (children.length === 0) return false;

        let currentPos = isHorizontal ? padding.left : padding.top;
        
        let maxCrossSize = 0;
        let totalMainSize = 0;

        // Pass 1: Compute relative positions sequentially and find max cross size
        for (let i = 0; i < children.length; i++) {
            const child = children[i];
            
            if (isHorizontal) {
                child.transform.x = currentPos;
                currentPos += child.width + spacing;
                maxCrossSize = Math.max(maxCrossSize, child.height);
            } else {
                child.transform.y = currentPos;
                currentPos += child.height + spacing;
                maxCrossSize = Math.max(maxCrossSize, child.width);
            }
        }

        totalMainSize = currentPos - spacing; // remove last spacing
        
        // HUG sizing logic
        let boundsChanged = false;
        
        const newWidth = isHorizontal 
            ? (layout.primaryAxisSizing === 'HUG' ? totalMainSize + padding.right : container.width)
            : (layout.counterAxisSizing === 'HUG' ? maxCrossSize + padding.left + padding.right : container.width);
            
        const newHeight = isHorizontal
            ? (layout.counterAxisSizing === 'HUG' ? maxCrossSize + padding.top + padding.bottom : container.height)
            : (layout.primaryAxisSizing === 'HUG' ? totalMainSize + padding.bottom : container.height);

        if (newWidth !== container.width || newHeight !== container.height) {
            container.width = Math.max(1, newWidth);
            container.height = Math.max(1, newHeight);
            boundsChanged = true;
        }

        const containerInnerWidth = container.width - padding.left - padding.right;
        const containerInnerHeight = container.height - padding.top - padding.bottom;

        // Apply primary axis alignment if FIXED and space left
        if (layout.primaryAxisSizing === 'FIXED') {
            const availableSpace = isHorizontal ? containerInnerWidth - totalMainSize : containerInnerHeight - totalMainSize;
            if (availableSpace > 0) {
                if (layout.primaryAxisAlignItems === 'CENTER') {
                    const offset = availableSpace / 2;
                    for (const child of children) {
                        if (isHorizontal) child.transform.x += offset;
                        else child.transform.y += offset;
                    }
                } else if (layout.primaryAxisAlignItems === 'FLEX_END') {
                    const offset = availableSpace;
                    for (const child of children) {
                        if (isHorizontal) child.transform.x += offset;
                        else child.transform.y += offset;
                    }
                } else if (layout.primaryAxisAlignItems === 'SPACE_BETWEEN' && children.length > 1) {
                    const spaceToAdd = availableSpace / (children.length - 1);
                    let offset = 0;
                    for (let i = 0; i < children.length; i++) {
                        const child = children[i];
                        if (isHorizontal) child.transform.x += offset;
                        else child.transform.y += offset;
                        offset += spaceToAdd;
                    }
                }
            }
        }

        // Apply cross axis alignment
        for (const child of children) {
            if (isHorizontal) {
                if (layout.counterAxisAlignItems === 'CENTER') {
                    child.transform.y = padding.top + (containerInnerHeight - child.height) / 2;
                } else if (layout.counterAxisAlignItems === 'FLEX_END') {
                    child.transform.y = container.height - padding.bottom - child.height;
                } else {
                    child.transform.y = padding.top;
                }
            } else {
                if (layout.counterAxisAlignItems === 'CENTER') {
                    child.transform.x = padding.left + (containerInnerWidth - child.width) / 2;
                } else if (layout.counterAxisAlignItems === 'FLEX_END') {
                    child.transform.x = container.width - padding.right - child.width;
                } else {
                    child.transform.x = padding.left;
                }
            }
            
            // Mark transform dirty so the world matrix is recomputed
            child.markTransformDirty(); 
        }

        return boundsChanged;
    }
}
