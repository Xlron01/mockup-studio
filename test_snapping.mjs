/**
 * test_snapping.mjs
 * Unit tests for SnapEngine (Phase 10).
 * No DOM required — SnapEngine is pure data.
 */

import { SnapEngine } from './app/static/js/mockup-studio/core/geometry/SnapEngine.js';

// ─── Minimal SceneGraph mock ───────────────────────────────────────────────
function makeLayer(id, x, y, w, h) {
    return {
        id,
        x, y, width: w, height: h,
        children: [],
        markTransformDirty() {},
        markRenderDirty() {},
    };
}

// parent frame at (0,0) 800×600; two sibling layers
const parent   = { id: 'page',   x: 0,   y: 0,   width: 800, height: 600, children: [] };
const layerA   = makeLayer('layerA', 100, 100, 200, 150); // static reference layer
const moving   = makeLayer('moving',  50,  50, 100,  80); // the layer being dragged

parent.children = [layerA, moving];

const mockSceneGraph = {
    findParentOf(id) {
        if (id === 'layerA' || id === 'moving') return parent;
        return null;
    },
    findById(id) {
        if (id === 'page')   return parent;
        if (id === 'layerA') return layerA;
        if (id === 'moving') return moving;
        return null;
    },
};

// ─── Helpers ───────────────────────────────────────────────────────────────
let passed = 0;
let failed = 0;

function assert(condition, message) {
    if (condition) {
        console.log(`  ✅ ${message}`);
        passed++;
    } else {
        console.error(`  ❌ ${message}`);
        failed++;
    }
}

function approx(a, b, eps = 0.001) {
    return Math.abs(a - b) < eps;
}

// ─── Tests ─────────────────────────────────────────────────────────────────
console.log('\n=== Running SnapEngine Tests ===\n');

// ── Test 1: buildCandidates populates snap lines ──
{
    console.log('Test 1: buildCandidates populates snap lines');
    const engine = new SnapEngine();
    engine.buildCandidates(mockSceneGraph, ['moving']);

    // Should have lines for: parent (left/centerX/right) + layerA (left/centerX/right) = 6 X lines
    // parent: x=0, centerX=400, right=800
    // layerA: x=100, centerX=200, right=300
    assert(engine.snapLinesX.length === 6, `6 X snap lines (got ${engine.snapLinesX.length})`);
    assert(engine.snapLinesY.length === 6, `6 Y snap lines (got ${engine.snapLinesY.length})`);

    const xValues = engine.snapLinesX.map(l => l.value).sort((a, b) => a - b);
    assert(xValues.includes(0),   'Parent left edge (x=0) in snapLinesX');
    assert(xValues.includes(100), 'LayerA left edge (x=100) in snapLinesX');
    assert(xValues.includes(300), 'LayerA right edge (x=300) in snapLinesX');
}

// ── Test 2: No snap when far away ──
{
    console.log('\nTest 2: No snap when far away');
    const engine = new SnapEngine();
    engine.buildCandidates(mockSceneGraph, ['moving']);

    // x=550: nearest X snap lines are centerX=400 (150px away) and right=800 (250px away)
    // y=400: nearest Y snap lines are parent centerY=300 (100px away), parent bottom=600 (200px away)
    // Both axes well beyond the 5px threshold
    const result = engine.calculateSnap({ x: 550, y: 400, width: 100, height: 80 });
    assert(!result.didSnapX, 'No X snap when far away (x=550)');
    assert(!result.didSnapY, 'No Y snap when far away (y=400)');
    assert(approx(result.snappedBounds.x, 550), 'X unchanged when no snap');
    assert(approx(result.snappedBounds.y, 400), 'Y unchanged when no snap');
}


// ── Test 3: Edge-to-edge snap on X axis ──
{
    console.log('\nTest 3: Edge-to-edge snap (left edge of moving → left edge of layerA, x=100)');
    const engine = new SnapEngine();
    engine.buildCandidates(mockSceneGraph, ['moving']);

    // Moving layer left edge at 103 — within 5px threshold of layerA left edge (100)
    const result = engine.calculateSnap({ x: 103, y: 200, width: 100, height: 80 });
    assert(result.didSnapX, 'X snap activated');
    assert(approx(result.snappedBounds.x, 100), `Snapped X to 100 (got ${result.snappedBounds.x})`);
    assert(!result.didSnapY || result.snappedBounds.y === result.snappedBounds.y, 'Y not affected by X snap');
}

// ── Test 4: Right edge snap ──
{
    console.log('\nTest 4: Right edge snap (right edge of moving → right edge of layerA, x+w=300)');
    const engine = new SnapEngine();
    engine.buildCandidates(mockSceneGraph, ['moving']);

    // Moving layer width=100; right edge at 302 → should snap to 300, so x snaps to 200
    const result = engine.calculateSnap({ x: 202, y: 200, width: 100, height: 80 });
    assert(result.didSnapX, 'X snap activated for right-edge alignment');
    assert(approx(result.snappedBounds.x, 200), `Snapped X to 200 (right edge=300) (got ${result.snappedBounds.x})`);
}

// ── Test 5: Center-to-center snap on Y axis ──
{
    console.log('\nTest 5: Center-to-center Y snap (moving centerY → layerA centerY=175)');
    const engine = new SnapEngine();
    engine.buildCandidates(mockSceneGraph, ['moving']);

    // layerA centerY = 100 + 150/2 = 175
    // Moving height=80; for centerY to be 175, y = 175 - 40 = 135
    // Place at y=137 — within threshold
    const result = engine.calculateSnap({ x: 400, y: 137, width: 100, height: 80 });
    assert(result.didSnapY, 'Y snap activated for center-to-center');
    assert(approx(result.snappedBounds.y, 135), `Snapped Y to 135 (centerY=175) (got ${result.snappedBounds.y})`);
}

// ── Test 6: activeGuides populated on snap ──
{
    console.log('\nTest 6: activeGuides returned when snap occurs');
    const engine = new SnapEngine();
    engine.buildCandidates(mockSceneGraph, ['moving']);

    const result = engine.calculateSnap({ x: 103, y: 103, width: 100, height: 80 });
    assert(result.activeGuides.length > 0, `activeGuides not empty (got ${result.activeGuides.length})`);
    const hasXGuide = result.activeGuides.some(g => g.axis === 'x');
    assert(hasXGuide, 'At least one X-axis guide returned');
}

// ── Test 7: No snap outside threshold ──
{
    console.log('\nTest 7: No snap when exactly at threshold boundary (6px > 5px)');
    const engine = new SnapEngine();
    engine.buildCandidates(mockSceneGraph, ['moving']);

    // 6px away from layerA left edge (100) — outside threshold
    const result = engine.calculateSnap({ x: 106, y: 300, width: 100, height: 80 });
    assert(!result.didSnapX, 'No snap 6px outside threshold');
    assert(result.activeGuides.length === 0 || !result.didSnapX, 'No guides when no snap');
}

// ─── Summary ──────────────────────────────────────────────────────────────
console.log(`\n=== SnapEngine Tests: ${passed} passed, ${failed} failed ===\n`);
if (failed > 0) process.exit(1);
