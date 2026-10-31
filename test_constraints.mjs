/**
 * test_constraints.mjs
 * Unit tests for ConstraintResolver (Phase 11).
 */

import { ConstraintResolver } from './app/static/js/mockup-studio/core/constraints/ConstraintResolver.js';
import { HConstraint, VConstraint } from './app/static/js/mockup-studio/core/constraints/ConstraintTypes.js';

function makeLayer(x, y, w, h, hConstraint, vConstraint) {
    return {
        transform: { x, y },
        width: w,
        height: h,
        constraints: { horizontal: hConstraint, vertical: vConstraint },
        markTransformDirty() { this.dirty = true; },
        dirty: false
    };
}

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

console.log('\n=== Running Constraints Tests ===\n');

// ── Test 1: No change when parent size doesn't change ──
{
    const layer = makeLayer(10, 10, 50, 50, HConstraint.LEFT_RIGHT, VConstraint.TOP_BOTTOM);
    ConstraintResolver.resolve(layer, { width: 100, height: 100 }, { width: 100, height: 100 });
    assert(!layer.dirty, 'Layer not marked dirty if parent size unchanged');
    assert(layer.width === 50, 'Width unchanged');
}

// ── Test 2: LEFT and TOP (Default) ──
{
    const layer = makeLayer(10, 10, 50, 50, HConstraint.LEFT, VConstraint.TOP);
    ConstraintResolver.resolve(layer, { width: 100, height: 100 }, { width: 200, height: 200 }); // +100 w/h
    assert(layer.transform.x === 10 && layer.transform.y === 10, 'Position unchanged for LEFT/TOP');
    assert(layer.width === 50 && layer.height === 50, 'Size unchanged for LEFT/TOP');
}

// ── Test 3: RIGHT and BOTTOM ──
{
    // Parent grows by 100 on both axes.
    // Child x/y should increase by 100 to maintain distance from right/bottom edges.
    const layer = makeLayer(40, 40, 50, 50, HConstraint.RIGHT, VConstraint.BOTTOM);
    ConstraintResolver.resolve(layer, { width: 100, height: 100 }, { width: 200, height: 200 });
    assert(layer.transform.x === 140, 'X shifted by +100 for RIGHT constraint');
    assert(layer.transform.y === 140, 'Y shifted by +100 for BOTTOM constraint');
    assert(layer.width === 50 && layer.height === 50, 'Size unchanged');
}

// ── Test 4: LEFT_RIGHT and TOP_BOTTOM ──
{
    // Parent grows by 50w, 30h.
    // Child size should grow by same amount. Position unchanged.
    const layer = makeLayer(10, 10, 50, 50, HConstraint.LEFT_RIGHT, VConstraint.TOP_BOTTOM);
    ConstraintResolver.resolve(layer, { width: 100, height: 100 }, { width: 150, height: 130 });
    assert(layer.transform.x === 10 && layer.transform.y === 10, 'Position unchanged');
    assert(layer.width === 100, 'Width increased by 50');
    assert(layer.height === 80, 'Height increased by 30');
}

// ── Test 5: CENTER ──
{
    // Parent grows by 100.
    // Center point of parent shifts by +50. Child should shift by +50.
    const layer = makeLayer(25, 25, 50, 50, HConstraint.CENTER, VConstraint.CENTER);
    ConstraintResolver.resolve(layer, { width: 100, height: 100 }, { width: 200, height: 200 });
    assert(layer.transform.x === 75, 'X shifted by half of delta (+50)');
    assert(layer.transform.y === 75, 'Y shifted by half of delta (+50)');
    assert(layer.width === 50, 'Size unchanged');
}

// ── Test 6: SCALE ──
{
    // Parent doubles in size (100 -> 200)
    // Child pos and size should both double
    const layer = makeLayer(10, 20, 50, 40, HConstraint.SCALE, VConstraint.SCALE);
    ConstraintResolver.resolve(layer, { width: 100, height: 100 }, { width: 200, height: 200 });
    assert(layer.transform.x === 20, 'X scaled (10 -> 20)');
    assert(layer.transform.y === 40, 'Y scaled (20 -> 40)');
    assert(layer.width === 100, 'Width scaled (50 -> 100)');
    assert(layer.height === 80, 'Height scaled (40 -> 80)');
}

console.log(`\n=== Constraints Tests: ${passed} passed, ${failed} failed ===\n`);
if (failed > 0) process.exit(1);
