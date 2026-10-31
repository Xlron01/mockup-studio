/**
 * test_prototype.mjs
 * Phase 15: Prototype Engine Tests
 * Run with: node test_prototype.mjs
 */

import { Layer } from './app/static/js/mockup-studio/core/document/Layer.js';
import { PrototypeLink, PrototypeTrigger, PrototypeAction, PrototypeAnimation } from './app/static/js/mockup-studio/core/prototype/PrototypeLink.js';
import { PrototypeEngine } from './app/static/js/mockup-studio/core/prototype/PrototypeEngine.js';
import { AddPrototypeLinkCommand } from './app/static/js/mockup-studio/core/history/commands/AddPrototypeLinkCommand.js';
import { RemovePrototypeLinkCommand } from './app/static/js/mockup-studio/core/history/commands/RemovePrototypeLinkCommand.js';

let passed = 0, failed = 0;
function assert(condition, message) {
    if (condition) { console.log(`  ✅ PASS: ${message}`); passed++; }
    else { console.error(`  ❌ FAIL: ${message}`); failed++; }
}

// Minimal stubs
class TestRenderer {
    constructor() { this.renderCount = 0; }
    render() { this.renderCount++; }
}
class TestInteractionManager {
    constructor() { this.disabled = false; this.lastForcedState = null; }
    forceTransitionTo(state) { this.lastForcedState = state; }
    disable() { this.disabled = true; }
    enable() { this.disabled = false; }
}
class TestSceneGraph {
    constructor(page) { this.page = page; }
    getActivePage() { return this.page; }
    findById(id) {
        const search = (node, targetId) => {
            if (node.id === targetId) return node;
            if (node.children) {
                for (const child of node.children) {
                    const res = search(child, targetId);
                    if (res) return res;
                }
            }
            return null;
        };
        return search(this.page, id);
    }
}

// ─── 1. Command Tests ────────────────────────────────────────────────────────
console.log('\n📌 Command Tests');
{
    const layer = new Layer('l1');
    const link = new PrototypeLink({ trigger: PrototypeTrigger.ON_CLICK, action: PrototypeAction.NAVIGATE, destinationFrameId: 'f2' });
    
    const addCmd = new AddPrototypeLinkCommand(layer, link);
    addCmd.execute();
    assert(layer.prototypeLinks.length === 1, 'AddPrototypeLinkCommand adds link to layer');
    assert(layer.prototypeLinks[0].destinationFrameId === 'f2', 'Link has correct destination');
    
    addCmd.undo();
    assert(layer.prototypeLinks.length === 0, 'AddPrototypeLinkCommand.undo removes link');

    addCmd.execute();
    const removeCmd = new RemovePrototypeLinkCommand(layer, link);
    removeCmd.execute();
    assert(layer.prototypeLinks.length === 0, 'RemovePrototypeLinkCommand removes link');
    
    removeCmd.undo();
    assert(layer.prototypeLinks.length === 1, 'RemovePrototypeLinkCommand.undo restores link');
}

// ─── 2. PrototypeEngine Enter/Exit ──────────────────────────────────────────
console.log('\n📌 PrototypeEngine State & Initialization');
{
    const f1 = new Layer('f1', 'FrameLayer', 'Frame 1');
    const page = { id: 'page1', children: [f1] };
    const sg = new TestSceneGraph(page);
    const im = new TestInteractionManager();
    const renderer = new TestRenderer();

    const engine = new PrototypeEngine(sg, im, renderer);
    assert(engine.isActive === false, 'Engine starts inactive');
    
    engine.enter();
    assert(engine.isActive === true, 'enter() activates engine');
    assert(im.lastForcedState === 'Idle', 'InteractionManager forced to Idle');
    assert(im.disabled === true, 'InteractionManager disabled');
    assert(engine.activePreviewFrameId === 'f1', 'First frame selected as activePreviewFrameId');
    assert(renderer.renderCount > 0, 'Renderer called on enter');
    
    engine.exit();
    assert(engine.isActive === false, 'exit() deactivates engine');
    assert(im.disabled === false, 'InteractionManager re-enabled');
}

// ─── 3. PrototypeEngine Navigation & Hit Test ───────────────────────────────
console.log('\n📌 PrototypeEngine Navigation & Hit Testing');
{
    // Setup hierarchy:
    // Frame 1
    //  └── Rect (with link to Frame 2)
    // Frame 2
    //  └── Rect (with link to BACK)
    
    const f1 = new Layer('f1', 'FrameLayer', 'Frame 1');
    f1._cachedWorldBounds = { minX: 0, minY: 0, maxX: 100, maxY: 100 };
    
    const btn1 = new Layer('btn1', 'VectorLayer', 'Button');
    btn1._cachedWorldBounds = { minX: 10, minY: 10, maxX: 50, maxY: 50 };
    btn1.parent = f1;
    f1.children = [btn1];

    const link1 = new PrototypeLink({ action: PrototypeAction.NAVIGATE, destinationFrameId: 'f2', animation: PrototypeAnimation.INSTANT });
    btn1.prototypeLinks = [link1];

    const f2 = new Layer('f2', 'FrameLayer', 'Frame 2');
    f2._cachedWorldBounds = { minX: 200, minY: 0, maxX: 300, maxY: 100 };
    
    const btn2 = new Layer('btn2', 'VectorLayer', 'Back Button');
    btn2._cachedWorldBounds = { minX: 210, minY: 10, maxX: 250, maxY: 50 };
    btn2.parent = f2;
    f2.children = [btn2];

    const link2 = new PrototypeLink({ action: PrototypeAction.BACK, animation: PrototypeAnimation.INSTANT });
    btn2.prototypeLinks = [link2];

    const page = { id: 'page', children: [f1, f2] };
    const sg = new TestSceneGraph(page);
    const engine = new PrototypeEngine(sg, new TestInteractionManager(), new TestRenderer());

    engine.enter(); // Starts at f1

    // Simluate click OUTSIDE btn1 (but inside f1)
    engine.handlePointer({ type: 'pointerdown', worldX: 80, worldY: 80 });
    assert(engine.activePreviewFrameId === 'f1', 'Click outside button does nothing');

    // Simulate click INSIDE btn1
    engine.handlePointer({ type: 'pointerdown', worldX: 30, worldY: 30 });
    assert(engine.activePreviewFrameId === 'f2', 'Click on btn1 navigates to f2');
    assert(engine.historyStack[0] === 'f1', 'f1 pushed to history stack');

    // Simulate click INSIDE btn2
    engine.handlePointer({ type: 'pointerdown', worldX: 220, worldY: 20 });
    assert(engine.activePreviewFrameId === 'f1', 'Click on btn2 (BACK) returns to f1');
    assert(engine.historyStack.length === 0, 'History stack popped');
}

// ─── Summary ──────────────────────────────────────────────────────────────────
console.log('\n' + '─'.repeat(50));
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed === 0) {
    console.log('🎉 All Prototype Engine tests passed!');
} else {
    console.log('⚠️  Some tests failed. Please review the output above.');
    process.exit(1);
}
