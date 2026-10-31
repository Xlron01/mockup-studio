/**
 * test_autolayout.mjs
 * Unit tests for AutoLayoutEngine (Phase 12).
 */

import { AutoLayoutEngine } from './app/static/js/mockup-studio/core/layout/AutoLayoutEngine.js';
import { DirtyFlags } from './app/static/js/mockup-studio/core/eval/DirtyFlags.js';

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

function makeLayer(w, h) {
    return {
        width: w, height: h,
        transform: { x: 0, y: 0 },
        visible: true,
        markTransformDirty: () => {}
    };
}

function makeContainer(layoutMode, primarySizing, counterSizing, padding, spacing) {
    return {
        width: 100, height: 100,
        layout: {
            layoutMode,
            primaryAxisSizing: primarySizing,
            counterAxisSizing: counterSizing,
            primaryAxisAlignItems: 'FLEX_START',
            counterAxisAlignItems: 'FLEX_START',
            padding: padding || { top: 0, right: 0, bottom: 0, left: 0 },
            itemSpacing: spacing || 0
        },
        children: []
    };
}

console.log('\n=== Running Auto Layout Tests ===\n');

// ── Test 1: Horizontal Fixed Sizing ──
{
    const container = makeContainer('HORIZONTAL', 'FIXED', 'FIXED', null, 10);
    const child1 = makeLayer(20, 20);
    const child2 = makeLayer(30, 20);
    container.children = [child1, child2];

    AutoLayoutEngine.resolve(container);
    
    assert(child1.transform.x === 0, 'Child 1 X is 0');
    assert(child2.transform.x === 30, 'Child 2 X is 30 (20 + 10 spacing)');
    assert(container.width === 100, 'Container width unchanged (FIXED)');
}

// ── Test 2: Vertical Hug Contents with Padding ──
{
    const pad = { top: 10, right: 10, bottom: 10, left: 10 };
    const container = makeContainer('VERTICAL', 'HUG', 'HUG', pad, 5);
    const child1 = makeLayer(40, 20);
    const child2 = makeLayer(50, 30);
    container.children = [child1, child2];

    AutoLayoutEngine.resolve(container);

    assert(child1.transform.y === 10, 'Child 1 Y is 10 (padding top)');
    assert(child2.transform.y === 35, 'Child 2 Y is 35 (10 + 20 + 5)');
    
    // Total height: 10(pt) + 20(c1) + 5(space) + 30(c2) + 10(pb) = 75
    assert(container.height === 75, 'Container height hugged to 75');
    // Total width: max(40, 50) + 10(pl) + 10(pr) = 70
    assert(container.width === 70, 'Container width hugged to 70');
}

// ── Test 3: Horizontal Alignment (CENTER / CENTER) ──
{
    const container = makeContainer('HORIZONTAL', 'FIXED', 'FIXED');
    container.layout.primaryAxisAlignItems = 'CENTER';
    container.layout.counterAxisAlignItems = 'CENTER';
    container.width = 100;
    container.height = 100;

    const child = makeLayer(40, 40);
    container.children = [child];

    AutoLayoutEngine.resolve(container);

    // Center in 100x100 -> x = (100-40)/2 = 30
    assert(child.transform.x === 30, 'Child X centered at 30');
    assert(child.transform.y === 30, 'Child Y centered at 30');
}

// ── Test 4: SPACE_BETWEEN Horizontal ──
{
    const container = makeContainer('HORIZONTAL', 'FIXED', 'FIXED');
    container.layout.primaryAxisAlignItems = 'SPACE_BETWEEN';
    container.width = 100;
    
    const child1 = makeLayer(20, 20);
    const child2 = makeLayer(20, 20);
    const child3 = makeLayer(20, 20);
    container.children = [child1, child2, child3];

    AutoLayoutEngine.resolve(container);

    // Total children = 60. Remaining space = 40. Gaps = 2. Gap size = 20.
    assert(child1.transform.x === 0, 'Child 1 at 0');
    assert(child2.transform.x === 40, 'Child 2 at 40');
    assert(child3.transform.x === 80, 'Child 3 at 80');
}

console.log(`\n=== Auto Layout Tests: ${passed} passed, ${failed} failed ===\n`);
if (failed > 0) process.exit(1);
