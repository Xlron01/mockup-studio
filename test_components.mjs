/**
 * test_components.mjs
 * Phase 14: Component Engine Tests
 * Run with: node test_components.mjs
 */

import { Layer } from './app/static/js/mockup-studio/core/document/Layer.js';
import { ComponentManager } from './app/static/js/mockup-studio/core/components/ComponentManager.js';
import { MakeComponentCommand } from './app/static/js/mockup-studio/core/history/commands/MakeComponentCommand.js';
import { CreateInstanceCommand } from './app/static/js/mockup-studio/core/history/commands/CreateInstanceCommand.js';
import { DirtyFlags } from './app/static/js/mockup-studio/core/eval/DirtyFlags.js';

// --- Minimal EventBus for tests ---
class TestEventBus {
    constructor() { this._handlers = {}; this.events = []; }
    on(event, fn) { (this._handlers[event] = this._handlers[event] || []).push(fn); }
    emit(event, data) {
        this.events.push({ event, data });
        (this._handlers[event] || []).forEach(fn => fn(data));
    }
}

// --- Minimal SceneGraph stub ---
class TestSceneGraph {
    constructor(page) {
        this.page = page;
        this._findById = (node, id) => {
            if (node.id === id) return node;
            if (node.children) for (const c of node.children) {
                const found = this._findById(c, id);
                if (found) return found;
            }
            return null;
        };
    }
    findById(id) { return this._findById(this.page, id); }
    getActivePage() { return this.page; }
    findParentOf(id) {
        const search = (node, target) => {
            if (!node.children) return null;
            if (node.children.find(c => c.id === target)) return node;
            for (const c of node.children) { const r = search(c, target); if (r) return r; }
            return null;
        };
        return search(this.page, id);
    }
}

let passed = 0, failed = 0;
function assert(condition, message) {
    if (condition) { console.log(`  ✅ PASS: ${message}`); passed++; }
    else { console.error(`  ❌ FAIL: ${message}`); failed++; }
}

// ─── makeComponent / unmakeComponent ────────────────────────────────────────
console.log('\n📌 MakeComponent Tests');
{
    const bus = new TestEventBus();
    const cm = new ComponentManager(bus);
    const layer = new Layer('l1', 'VectorLayer', 'Rect');

    assert(!layer.isComponent, 'Layer starts as non-component');

    cm.makeComponent(layer);
    assert(layer.isComponent, 'makeComponent sets isComponent=true');
    assert(bus.events.some(e => e.event === 'component:made'), 'component:made event fired');

    cm.unmakeComponent(layer);
    assert(!layer.isComponent, 'unmakeComponent resets isComponent=false');
}

// ─── MakeComponentCommand Undo/Redo ─────────────────────────────────────────
console.log('\n📌 MakeComponentCommand Tests');
{
    const bus = new TestEventBus();
    const cm = new ComponentManager(bus);
    const layer = new Layer('l2', 'VectorLayer', 'Button');

    const cmd = new MakeComponentCommand(layer, cm);
    cmd.execute();
    assert(layer.isComponent, 'execute() → isComponent=true');

    cmd.undo();
    assert(!layer.isComponent, 'undo() → isComponent=false');
}

// ─── createInstance ─────────────────────────────────────────────────────────
console.log('\n📌 createInstance Tests');
{
    const bus = new TestEventBus();
    const cm = new ComponentManager(bus);

    const master = new Layer('master-1', 'VectorLayer', 'Card');
    master.isComponent = true;
    master.style.fill = '#FF0000';
    master.width = 200;
    master.height = 100;

    const instance = cm.createInstance(master);
    assert(instance.sourceId === 'master-1', 'Instance.sourceId points to master');
    assert(instance.style.fill === '#FF0000', 'Instance copies master fill color');
    assert(instance.width === 200, 'Instance copies master width');
    assert(instance.height === 100, 'Instance copies master height');
    assert(Object.keys(instance.overrides).length === 0, 'Instance starts with no overrides');
    assert(instance.id !== master.id, 'Instance has unique ID');
    assert(instance.name.includes('Instance'), 'Instance name includes "Instance"');
}

// ─── syncInstance — respects overrides ──────────────────────────────────────
console.log('\n📌 syncInstance Tests');
{
    const bus = new TestEventBus();
    const cm = new ComponentManager(bus);

    const master = new Layer('master-2', 'VectorLayer', 'Banner');
    master.isComponent = true;
    master.style.fill = '#0000FF';
    master.style.stroke = '#000000';
    master.width = 300;

    const instance = cm.createInstance(master);

    // Give the instance an override on fill
    instance.overrides['style.fill'] = '#00FF00';
    instance.style.fill = '#00FF00';

    // Simulate master changing fill and stroke
    master.style.fill = '#FF00FF';
    master.style.stroke = '#FFFFFF';

    // Reset dirty flags to test sync
    instance._dirtyFlags = 0;

    cm.syncInstance(instance, master);

    // fill is overridden — should NOT sync
    assert(instance.style.fill === '#00FF00', 'syncInstance respects fill override');
    // stroke has no override — SHOULD sync
    assert(instance.style.stroke === '#FFFFFF', 'syncInstance applies stroke from master');
    // Instance should be render dirty after sync
    assert(instance.isDirty(DirtyFlags.RENDER), 'instance is marked render dirty after sync');
}

// ─── syncInstance — non-overridden top-level props ───────────────────────────
console.log('\n📌 syncInstance Top-Level Props');
{
    const bus = new TestEventBus();
    const cm = new ComponentManager(bus);

    const master = new Layer('master-3', 'VectorLayer', 'Box');
    master.isComponent = true;
    master.width = 100;
    master.content = 'Hello';

    const instance = cm.createInstance(master);

    // Override width on instance
    instance.overrides['width'] = 150;
    instance.width = 150;

    // Master updates width and content
    master.width = 200;
    master.content = 'World';
    instance._dirtyFlags = 0;

    cm.syncInstance(instance, master);

    assert(instance.width === 150, 'width override is protected during sync');
    assert(instance.content === 'World', 'content (no override) is synced from master');
}

// ─── detachInstance ──────────────────────────────────────────────────────────
console.log('\n📌 detachInstance Tests');
{
    const bus = new TestEventBus();
    const cm = new ComponentManager(bus);

    const master = new Layer('master-4', 'VectorLayer', 'Icon');
    master.isComponent = true;
    const instance = cm.createInstance(master);
    instance.overrides['style.fill'] = '#AABBCC';

    cm.detachInstance(instance);
    assert(instance.sourceId === null, 'detachInstance clears sourceId');
    assert(Object.keys(instance.overrides).length === 0, 'detachInstance clears overrides');
    assert(!instance.name.includes('Instance'), 'detachInstance cleans name');
    assert(bus.events.some(e => e.event === 'component:detached'), 'component:detached event fired');
}

// ─── CreateInstanceCommand Undo/Redo ─────────────────────────────────────────
console.log('\n📌 CreateInstanceCommand Tests');
{
    const bus = new TestEventBus();
    const cm = new ComponentManager(bus);

    const master = new Layer('master-5', 'VectorLayer', 'Widget');
    master.isComponent = true;
    master.style.fill = '#123456';

    const page = { id: 'page', children: [master] };
    master.parent = page;
    const sceneGraph = new TestSceneGraph(page);

    const cmd = new CreateInstanceCommand(master, sceneGraph, cm);
    cmd.execute();

    assert(page.children.length === 2, 'execute() adds instance to page');
    const addedInstance = page.children[1];
    assert(addedInstance.sourceId === 'master-5', 'created instance has correct sourceId');
    assert(addedInstance.style.fill === '#123456', 'instance has master fill');

    cmd.undo();
    assert(page.children.length === 1, 'undo() removes instance from page');

    cmd.redo();
    assert(page.children.length === 2, 'redo() re-adds instance to page');
}

// ─── Override auto-registration via ChangePropertyCommand ───────────────────
console.log('\n📌 Override Auto-Registration Tests');
{
    // Simulate what ChangePropertyCommand._applyProperties does for Instances
    const instance = new Layer('inst-1', 'VectorLayer', 'Chip');
    instance.sourceId = 'master-x';
    instance.style.fill = '#FFFFFF';

    // Simulate _applyProperties logic for style: { fill: '#AAAAAA' }
    const propertyMap = { style: { fill: '#AAAAAA' } };
    for (const key in propertyMap) {
        if (typeof propertyMap[key] === 'object' && propertyMap[key] !== null) {
            Object.assign(instance[key], propertyMap[key]);
            for (const subKey in propertyMap[key]) {
                instance.overrides[`${key}.${subKey}`] = propertyMap[key][subKey];
            }
        }
    }

    assert(instance.style.fill === '#AAAAAA', 'property applied to instance');
    assert(instance.overrides['style.fill'] === '#AAAAAA', 'override registered automatically');
}

// ─── Summary ──────────────────────────────────────────────────────────────────
console.log('\n' + '─'.repeat(50));
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed === 0) {
    console.log('🎉 All Component Engine tests passed!');
} else {
    console.log('⚠️  Some tests failed. Please review the output above.');
    process.exit(1);
}
