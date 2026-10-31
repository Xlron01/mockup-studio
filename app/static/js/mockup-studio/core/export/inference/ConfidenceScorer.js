/**
 * ConfidenceScorer.js
 * Phase 15.5: Scores the confidence of a layout inference.
 */
export class ConfidenceScorer {
    static score(clusterResult, gapResult, alignmentResult) {
        let score = 100;

        // Base checks
        if (!clusterResult || clusterResult.direction === 'NONE') {
            return 0; // Fallback immediately
        }

        if (clusterResult.children.length <= 1) {
            score -= 30; // Not much of a flex layout if 0 or 1 child
        }

        // Overlap penalty
        if (clusterResult.hasOverlap) {
            score -= 50; 
            // Note: As per user feedback, currently overlaps on ANY children reduce score by 50.
            // In the future, this could be restricted to sibling-only overlap analysis.
        }

        // Gap penalties
        if (gapResult) {
            if (gapResult.maxGap - gapResult.minGap > 3) {
                score -= 20; // Irregular gaps
            }
        }

        // Alignment penalties
        if (alignmentResult && alignmentResult.deviations > 0) {
            score -= (15 * alignmentResult.deviations); // Penalty per unaligned element
        }

        return Math.max(0, score);
    }
}
