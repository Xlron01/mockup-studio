/**
 * GapCalculator.js
 * Phase 15.5: Calculates gaps between elements in a cluster.
 */
export class GapCalculator {
    static calculate(children, direction) {
        if (!children || children.length < 2) {
            return { gap: 0, minGap: 0, maxGap: 0 };
        }

        const gaps = [];
        for (let i = 0; i < children.length - 1; i++) {
            const current = children[i];
            const next = children[i + 1];
            
            const curBounds = current._cachedWorldBounds || { minX: current.x, minY: current.y, maxX: current.x + current.width, maxY: current.y + current.height };
            const nextBounds = next._cachedWorldBounds || { minX: next.x, minY: next.y, maxX: next.x + next.width, maxY: next.y + next.height };

            let gap = 0;
            if (direction === 'ROW') {
                gap = nextBounds.minX - curBounds.maxX;
            } else if (direction === 'COLUMN') {
                gap = nextBounds.minY - curBounds.maxY;
            }
            gaps.push(gap);
        }

        const minGap = Math.min(...gaps);
        const maxGap = Math.max(...gaps);
        
        // Calculate average gap
        const avgGap = gaps.reduce((sum, g) => sum + g, 0) / gaps.length;

        return {
            gap: Math.round(avgGap),
            minGap,
            maxGap,
            allGaps: gaps
        };
    }
}
