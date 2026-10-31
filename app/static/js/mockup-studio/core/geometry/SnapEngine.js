/**
 * SnapEngine.js
 * Calculates snapping candidates once at drag-start, then performs
 * fast O(N) alignment checks on every pointer-move.
 *
 * Key design decisions:
 *   - NO EventBus reference. Returns pure data objects.
 *     The calling State (DraggingState) decides what to emit.
 *   - Candidates are scoped to siblings + parent bounds only,
 *     keeping N very small for typical design scenes.
 *   - "Snap Lines" are pre-computed at buildCandidates() time,
 *     so pointer-move is a plain array scan.
 */
export class SnapEngine {
    /** Pixel distance within which a snap activates */
    static THRESHOLD = 5;

    constructor() {
        /** @type {Array<{axis:'x'|'y', value:number, layerId:string, edgeType:string}>} */
        this.snapLinesX = [];
        this.snapLinesY = [];
        this._candidates = [];
    }

    // ─── Phase 1 (Pointer Down): Pre-compute candidate snap lines ───────────

    /**
     * Build the pool of snap targets from siblings and the parent.
     *
     * @param {import('../document/SceneGraph.js').SceneGraph} sceneGraph
     * @param {string[]} movingLayerIds  - IDs being dragged (excluded from candidates)
     */
    buildCandidates(sceneGraph, movingLayerIds) {
        this.snapLinesX = [];
        this.snapLinesY = [];
        this._candidates = [];

        const movingSet = new Set(movingLayerIds);

        // Use the first moving layer to locate siblings
        const firstId = movingLayerIds[0];
        const parent = firstId ? sceneGraph.findParentOf(firstId) : null;
        if (!parent) return;

        // Siblings + parent itself
        const nodes = [parent, ...(parent.children || [])];

        for (const node of nodes) {
            if (movingSet.has(node.id)) continue;

            const b = this._boundsOf(node);
            if (!b) continue;

            // 3 X snap lines per candidate: left, centerX, right
            this.snapLinesX.push({ value: b.x,                    layerId: node.id, edge: 'left'    });
            this.snapLinesX.push({ value: b.x + b.width / 2,      layerId: node.id, edge: 'centerX' });
            this.snapLinesX.push({ value: b.x + b.width,          layerId: node.id, edge: 'right'   });

            // 3 Y snap lines per candidate: top, centerY, bottom
            this.snapLinesY.push({ value: b.y,                    layerId: node.id, edge: 'top'     });
            this.snapLinesY.push({ value: b.y + b.height / 2,     layerId: node.id, edge: 'centerY' });
            this.snapLinesY.push({ value: b.y + b.height,         layerId: node.id, edge: 'bottom'  });
        }
    }

    // ─── Phase 2 (Pointer Move): Fast snap calculation ───────────────────────

    /**
     * Given the current (un-snapped) bounds of the moving layer(s),
     * find the closest snap and return corrected bounds + guide lines.
     *
     * @param {{ x: number, y: number, width: number, height: number }} currentBounds
     * @returns {{ snappedBounds: object, activeGuides: Array, didSnapX: boolean, didSnapY: boolean }}
     */
    calculateSnap(currentBounds) {
        const { x, y, width, height } = currentBounds;
        const T = SnapEngine.THRESHOLD;

        // Moving layer's own snap points
        const selfX = [x, x + width / 2, x + width];
        const selfY = [y, y + height / 2, y + height];

        let bestDX = T + 1; // larger than threshold = no snap
        let bestDY = T + 1;
        let snapX = x;
        let snapY = y;
        let activeGuides = [];

        // --- X axis ---
        for (const line of this.snapLinesX) {
            for (let si = 0; si < selfX.length; si++) {
                const diff = line.value - selfX[si];
                if (Math.abs(diff) < Math.abs(bestDX)) {
                    bestDX = diff;
                    // Adjust origin x depending on which self-edge snapped
                    if (si === 0) snapX = line.value;
                    else if (si === 1) snapX = line.value - width / 2;
                    else snapX = line.value - width;
                }
            }
        }

        // --- Y axis ---
        for (const line of this.snapLinesY) {
            for (let si = 0; si < selfY.length; si++) {
                const diff = line.value - selfY[si];
                if (Math.abs(diff) < Math.abs(bestDY)) {
                    bestDY = diff;
                    if (si === 0) snapY = line.value;
                    else if (si === 1) snapY = line.value - height / 2;
                    else snapY = line.value - height;
                }
            }
        }

        const didSnapX = Math.abs(bestDX) <= T;
        const didSnapY = Math.abs(bestDY) <= T;

        if (!didSnapX) snapX = x;
        if (!didSnapY) snapY = y;

        // Build guide lines for the renderer
        if (didSnapX) {
            activeGuides.push({ axis: 'x', value: snapX,                   start: snapY,          end: snapY + height });
            activeGuides.push({ axis: 'x', value: snapX + width,           start: snapY,          end: snapY + height });
        }
        if (didSnapY) {
            activeGuides.push({ axis: 'y', value: snapY,                   start: snapX,          end: snapX + width  });
            activeGuides.push({ axis: 'y', value: snapY + height,          start: snapX,          end: snapX + width  });
        }

        return {
            snappedBounds: { x: snapX, y: snapY, width, height },
            activeGuides,
            didSnapX,
            didSnapY,
        };
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    _boundsOf(node) {
        // Support both transform-based (Phase 4+) and plain x/y layers
        if (node.transform) {
            return {
                x: node.transform.x,
                y: node.transform.y,
                width:  node.transform.width  ?? node.width  ?? 0,
                height: node.transform.height ?? node.height ?? 0,
            };
        }
        if (node.x !== undefined) {
            return { x: node.x, y: node.y, width: node.width ?? 0, height: node.height ?? 0 };
        }
        return null;
    }
}
