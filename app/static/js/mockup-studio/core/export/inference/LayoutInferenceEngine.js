import { RowColumnClusterer } from './RowColumnClusterer.js';
import { GapCalculator } from './GapCalculator.js';
import { AlignmentDetector } from './AlignmentDetector.js';
import { ConfidenceScorer } from './ConfidenceScorer.js';

/**
 * LayoutInferenceEngine.js
 * Phase 15.5: Analyzes a list of children to infer if they form a flex layout.
 */
export class LayoutInferenceEngine {
    static analyze(children) {
        if (!children || children.length === 0) {
            return { type: 'ABSOLUTE', confidence: 0 };
        }

        // 1. Cluster elements
        const clusterResult = RowColumnClusterer.cluster(children);
        
        if (clusterResult.direction === 'NONE' || clusterResult.hasOverlap) {
            return { type: 'ABSOLUTE', confidence: ConfidenceScorer.score(clusterResult, null, null) };
        }

        const sortedChildren = clusterResult.children;

        // 2. Calculate Gaps
        const gapResult = GapCalculator.calculate(sortedChildren, clusterResult.direction);

        // 3. Detect Alignment
        const alignResult = AlignmentDetector.detect(sortedChildren, clusterResult.direction);

        // 4. Score Confidence
        const confidence = ConfidenceScorer.score(clusterResult, gapResult, alignResult);

        return {
            type: 'FLEX',
            direction: clusterResult.direction.toLowerCase(), // 'row' or 'column'
            gap: gapResult.gap,
            alignItems: alignResult.alignItems,
            justifyContent: 'flex-start', // Inference defaults to flex-start for main axis
            confidence,
            sortedChildren
        };
    }
}
