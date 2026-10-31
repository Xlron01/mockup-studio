/**
 * RowColumnClusterer.js
 * Phase 15.5: Determines if children form a Row, Column, or neither.
 */
export class RowColumnClusterer {
    static cluster(children) {
        if (!children || children.length === 0) {
            return { direction: 'NONE', children: [], hasOverlap: false };
        }
        if (children.length === 1) {
            return { direction: 'COLUMN', children, hasOverlap: false }; // Arbitrary default for single child
        }

        // Get bounds
        const boxes = children.map(c => {
            const b = c._cachedWorldBounds || { minX: c.x, minY: c.y, maxX: c.x + c.width, maxY: c.y + c.height };
            return { child: c, ...b };
        });

        const hasOverlap = this._checkOverlap(boxes);

        // Sort by X and Y
        const byX = [...boxes].sort((a, b) => a.minX - b.minX);
        const byY = [...boxes].sort((a, b) => a.minY - b.minY);

        // Check if they form a ROW (all share roughly same Y)
        let isRow = true;
        const rowTolerance = 5;
        let avgY = byY.reduce((sum, b) => sum + b.minY, 0) / byY.length;
        for (const b of byY) {
            if (Math.abs(b.minY - avgY) > rowTolerance && Math.abs(b.minY - byY[0].minY) > rowTolerance) {
                isRow = false;
                break;
            }
        }

        // Check if they form a COLUMN (all share roughly same X)
        let isCol = true;
        const colTolerance = 5;
        let avgX = byX.reduce((sum, b) => sum + b.minX, 0) / byX.length;
        for (const b of byX) {
            if (Math.abs(b.minX - avgX) > colTolerance && Math.abs(b.minX - byX[0].minX) > colTolerance) {
                isCol = false;
                break;
            }
        }

        if (isRow && !isCol) {
            return { direction: 'ROW', children: byX.map(b => b.child), hasOverlap };
        } else if (isCol && !isRow) {
            return { direction: 'COLUMN', children: byY.map(b => b.child), hasOverlap };
        } else if (isRow && isCol) {
            // If perfectly aligned in both, it's probably just a column or single item logic
            return { direction: 'COLUMN', children: byY.map(b => b.child), hasOverlap };
        }

        return { direction: 'NONE', children, hasOverlap };
    }

    static _checkOverlap(boxes) {
        for (let i = 0; i < boxes.length; i++) {
            for (let j = i + 1; j < boxes.length; j++) {
                const a = boxes[i];
                const b = boxes[j];
                // Check intersection
                if (a.minX < b.maxX && a.maxX > b.minX &&
                    a.minY < b.maxY && a.maxY > b.minY) {
                    return true;
                }
            }
        }
        return false;
    }
}
