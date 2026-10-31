/**
 * AlignmentDetector.js
 * Phase 15.5: Determines cross-axis alignment for a cluster.
 */
export class AlignmentDetector {
    static detect(children, direction) {
        if (!children || children.length < 2) {
            return { alignItems: 'flex-start', deviations: 0 };
        }

        const boxes = children.map(c => c._cachedWorldBounds || { minX: c.x, minY: c.y, maxX: c.x + c.width, maxY: c.y + c.height });
        
        let startMatch = 0, centerMatch = 0, endMatch = 0;
        const tolerance = 2; // ±2px tolerance for alignment

        if (direction === 'ROW') {
            // Compare Y axis for cross-axis alignment
            const firstBox = boxes[0];
            const firstCenter = (firstBox.minY + firstBox.maxY) / 2;

            for (let i = 1; i < boxes.length; i++) {
                const b = boxes[i];
                const center = (b.minY + b.maxY) / 2;

                if (Math.abs(b.minY - firstBox.minY) <= tolerance) startMatch++;
                if (Math.abs(center - firstCenter) <= tolerance) centerMatch++;
                if (Math.abs(b.maxY - firstBox.maxY) <= tolerance) endMatch++;
            }
        } else if (direction === 'COLUMN') {
            // Compare X axis for cross-axis alignment
            const firstBox = boxes[0];
            const firstCenter = (firstBox.minX + firstBox.maxX) / 2;

            for (let i = 1; i < boxes.length; i++) {
                const b = boxes[i];
                const center = (b.minX + b.maxX) / 2;

                if (Math.abs(b.minX - firstBox.minX) <= tolerance) startMatch++;
                if (Math.abs(center - firstCenter) <= tolerance) centerMatch++;
                if (Math.abs(b.maxX - firstBox.maxX) <= tolerance) endMatch++;
            }
        }

        const totalComparisons = boxes.length - 1;
        
        let alignItems = 'flex-start';
        let deviations = totalComparisons;

        if (centerMatch === totalComparisons) {
            alignItems = 'center';
            deviations = 0;
        } else if (startMatch === totalComparisons) {
            alignItems = 'flex-start';
            deviations = 0;
        } else if (endMatch === totalComparisons) {
            alignItems = 'flex-end';
            deviations = 0;
        } else {
            // Pick the best match
            const max = Math.max(startMatch, centerMatch, endMatch);
            deviations = totalComparisons - max;
            if (max === centerMatch) alignItems = 'center';
            else if (max === endMatch) alignItems = 'flex-end';
            else alignItems = 'flex-start'; // Default fallback
        }

        return { alignItems, deviations };
    }
}
