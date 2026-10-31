/**
 * test_designsystem.mjs
 * Phase 13: Design System Engine Tests
 * Run with: node test_designsystem.mjs
 */

import { Style, StyleType } from './app/static/js/mockup-studio/core/designsystem/Style.js';
import { StyleManager } from './app/static/js/mockup-studio/core/designsystem/StyleManager.js';
import { Layer } from './app/static/js/mockup-studio/core/document/Layer.js';
import { DirtyFlags } from './app/static/js/mockup-studio/core/eval/DirtyFlags.js';

// --- Minimal EventBus for tests ---
class TestEventBus {
    constructor() { this._handlers = {}; }
    on(event, fn) { (this._handlers[event] = this._handlers[event] || []).push(fn); }
    emit(event, data) { (this._handlers[event] || []).forEach(fn => fn(data)); }
}

let passed = 0;
let failed = 0;

function assert(condition, message) {
    if (condition) {
        console.log(`  ✅ PASS: ${message}`);
        passed++;
    } else {
        console.error(`  ❌ FAIL: ${message}`);
        failed++;
    }
}

// ─── Style Tests ────────────────────────────────────────────────────────────
console.log('\n📌 Style Model Tests');
{
    const s = new Style('id-1', 'Primary Blue', StyleType.COLOR, '#0055FF');
    assert(s.id === 'id-1', 'Style has correct ID');
    assert(s.name === 'Primary Blue', 'Style has correct name');
    assert(s.type === StyleType.COLOR, 'Style has correct type');
    assert(s.value === '#0055FF', 'Style has correct value');
}

// ─── StyleManager Tests ─────────────────────────────────────────────────────
console.log('\n📌 StyleManager Tests');
{
    const bus = new TestEventBus();
    const sm = new StyleManager(bus);

    const s1 = new Style('s1', 'Primary', StyleType.COLOR, '#FF0000');
    const s2 = new Style('s2', 'Secondary', StyleType.COLOR, '#00FF00');

    let changedEvents = 0;
    bus.on('style:changed', () => changedEvents++);

    sm.addStyle(s1);
    sm.addStyle(s2);
    assert(sm.getAllStyles().length === 2, 'StyleManager stores 2 styles');
    assert(changedEvents === 2, 'style:changed emitted on addStyle (x2)');

    sm.updateStyle('s1', { value: '#0000FF' });
    assert(sm.getStyle('s1').value === '#0000FF', 'updateStyle changes value');
    assert(changedEvents === 3, 'style:changed emitted on updateStyle');

    sm.removeStyle('s2');
    assert(sm.getAllStyles().length === 1, 'removeStyle removes the style');
    assert(changedEvents === 4, 'style:changed emitted on removeStyle');
}

// ─── Layer.boundStyles + getResolvedStyle Tests ──────────────────────────────
console.log('\n📌 Layer Binding Tests');
{
    const bus = new TestEventBus();
    const sm = new StyleManager(bus);
    const primary = new Style('p1', 'Primary', StyleType.COLOR, '#AA00FF');
    sm.addStyle(primary);

    const layer = new Layer('l1', 'Rectangle', 'VectorLayer');
    layer.style.fill = '#FFFFFF'; // local value

    assert(layer.getResolvedStyle('fill', sm) === '#FFFFFF', 'Returns local style when unbound');

    // Bind fill to the primary color style
    layer.boundStyles['fill'] = 'p1';
    assert(layer.getResolvedStyle('fill', sm) === '#AA00FF', 'Returns style value when bound');

    // Update the style - binding should auto-reflect
    sm.updateStyle('p1', { value: '#FF5500' });
    assert(layer.getResolvedStyle('fill', sm) === '#FF5500', 'Reflects updated style value');

    // Missing/removed style falls back to local
    layer.boundStyles['fill'] = 'non-existent-id';
    assert(layer.getResolvedStyle('fill', sm) === '#FFFFFF', 'Falls back to local if style not found');

    // Unbound
    delete layer.boundStyles['fill'];
    assert(layer.getResolvedStyle('fill', sm) === '#FFFFFF', 'Returns local after unbinding');
}

// ─── SceneGraph Dirty Propagation Tests ──────────────────────────────────────
console.log('\n📌 SceneGraph Reactivity Tests (Traversal)');
{
    // Mock a minimal page/node structure
    const bus = new TestEventBus();
    const sm = new StyleManager(bus);

    const styleColor = new Style('c1', 'Brand', StyleType.COLOR, '#AABBCC');
    const styleText = new Style('t1', 'Body', StyleType.TEXT, null);
    sm.addStyle(styleColor);
    sm.addStyle(styleText);

    // Create layers that mimic the binding map
    const layerA = new Layer('A', 'Rect', 'VectorLayer');
    const layerB = new Layer('B', 'Rect', 'VectorLayer');
    const layerC = new Layer('C', 'Text', 'TextLayer');
    layerA.boundStyles = { fill: 'c1' };
    layerB.boundStyles = { fill: 'c1' };
    layerC.boundStyles = { fontFamily: 't1' };

    // Mock page with children
    const page = { children: [layerA, layerB, layerC] };

    // Simulate the SceneGraph._onStyleChanged logic directly
    function onStyleChanged(style, page) {
        const traverse = (node) => {
            if (node.boundStyles) {
                const bindsToStyle = Object.values(node.boundStyles).includes(style.id);
                if (bindsToStyle) {
                    if (style.type === 'COLOR' || style.type === 'EFFECT') {
                        node.markRenderDirty();
                    } else if (style.type === 'TEXT') {
                        node.markTransformDirty();
                    }
                }
            }
            if (node.children) node.children.forEach(traverse);
        };
        traverse(page);
    }

    // Reset all dirty flags first (constructor initializes them as DIRTY by default)
    layerA._dirtyFlags = 0;
    layerB._dirtyFlags = 0;
    layerC._dirtyFlags = 0;

    // Test: Changing the COLOR style marks A and B but NOT C as render dirty
    onStyleChanged(styleColor, page);
    assert(layerA.isDirty(DirtyFlags.RENDER), 'layerA (fill bound to color) is render dirty');
    assert(layerB.isDirty(DirtyFlags.RENDER), 'layerB (fill bound to color) is render dirty');
    // layerC has no fill binding to 'c1' so it should NOT be dirtied
    assert(!layerC.isDirty(DirtyFlags.RENDER), 'layerC (not bound to color style) is NOT render dirty');

    // Clear dirty flags before next test
    layerA._dirtyFlags = 0;
    layerB._dirtyFlags = 0;
    layerC._dirtyFlags = 0;

    // Test: Changing the TEXT style marks C as transform dirty but NOT A or B
    onStyleChanged(styleText, page);
    assert(layerC.isDirty(DirtyFlags.TRANSFORM), 'layerC (fontFamily bound to text) is transform dirty');
    assert(!layerA.isDirty(DirtyFlags.TRANSFORM), 'layerA is NOT transform dirty (bound to color, not text)');
    assert(!layerB.isDirty(DirtyFlags.TRANSFORM), 'layerB is NOT transform dirty (bound to color, not text)');
}

// ─── Summary ─────────────────────────────────────────────────────────────────
console.log('\n' + '─'.repeat(50));
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed === 0) {
    console.log('🎉 All Design System tests passed!');
} else {
    console.log('⚠️  Some tests failed. Please review the output above.');
    process.exit(1);
}
