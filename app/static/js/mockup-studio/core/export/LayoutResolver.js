import { LayoutInferenceEngine } from './inference/LayoutInferenceEngine.js';

/**
 * LayoutResolver.js
 * Phase 15.5: Determines the layout strategy for a Frame.
 */
const CONFIDENCE_THRESHOLD = 75;

export class LayoutResolver {
    static resolve(frame) {
        const children = frame.children || [];

        // 1. Explicit Auto Layout
        if (frame.layout && frame.layout.layoutMode !== 'NONE') {
            return {
                type: 'FLEX',
                direction: frame.layout.layoutMode.toLowerCase(),
                gap: frame.layout.itemSpacing || 0,
                alignItems: this._mapAlignItems(frame.layout.crossAxisAlignItems),
                justifyContent: this._mapJustifyContent(frame.layout.primaryAxisAlignItems),
                padding: {
                    top: frame.layout.paddingTop || 0,
                    right: frame.layout.paddingRight || 0,
                    bottom: frame.layout.paddingBottom || 0,
                    left: frame.layout.paddingLeft || 0
                },
                sortedChildren: children // Auto layout inherently orders children by DOM order
            };
        }

        // 2. Layout Inference
        const inferenceResult = LayoutInferenceEngine.analyze(children);
        if (inferenceResult.confidence >= CONFIDENCE_THRESHOLD) {
            // Inference doesn't natively handle padding yet, assume 0 for now.
            // Padding could be inferred by comparing child bounds to parent bounds.
            inferenceResult.padding = { top: 0, right: 0, bottom: 0, left: 0 };
            return inferenceResult;
        }

        // 3. Absolute Fallback
        return {
            type: 'ABSOLUTE',
            sortedChildren: children
        };
    }

    static _mapAlignItems(align) {
        switch (align) {
            case 'MIN': return 'flex-start';
            case 'CENTER': return 'center';
            case 'MAX': return 'flex-end';
            case 'STRETCH': return 'stretch';
            default: return 'flex-start';
        }
    }

    static _mapJustifyContent(align) {
        switch (align) {
            case 'MIN': return 'flex-start';
            case 'CENTER': return 'center';
            case 'MAX': return 'flex-end';
            case 'SPACE_BETWEEN': return 'space-between';
            default: return 'flex-start';
        }
    }
}
