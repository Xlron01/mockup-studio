import { EventBus } from './app/static/js/mockup-studio/core/events/EventBus.js';
import { SceneGraph } from './app/static/js/mockup-studio/core/document/SceneGraph.js';
import { MoveLayerCommand } from './app/static/js/mockup-studio/core/commands/MoveLayerCommand.js';
import { RenameLayerCommand } from './app/static/js/mockup-studio/core/commands/RenameLayerCommand.js';
import { LayerTreeRenderer } from './app/static/js/mockup-studio/ui/layer-tree/LayerTreeRenderer.js';

// ─── DOM Mocks ───────────────────────────────────────────────────────────────
class MockElement {
    constructor(tag) {
        this.tag = tag;
        this.className = '';
        this.innerHTML = '';
        this.children = [];
        this.dataset = {};
        this.style = {};
        this.listeners = {};
    }
    appendChild(el) { this.children.push(el); el.parentNode = this; return el; }
    removeChild(el) { this.children = this.children.filter(e => e !== el); return el; }
    replaceChild(newEl, oldEl) {
        const idx = this.children.indexOf(oldEl);
        if (idx !== -1) this.children[idx] = newEl;
        newEl.parentNode = this;
    }
    addEventListener(event, fn) {
        if (!this.listeners[event]) this.listeners[event] = [];
        this.listeners[event].push(fn);
    }
    querySelectorAll() { return []; }
    getBoundingClientRect() { return { top: 0, bottom: 20 }; }
    focus() {}
    select() {}
}

global.document = {
    getElementById: (id) => new MockElement(id),
    createElement: (tag) => new MockElement(tag),
    body: new MockElement('body'),
    addEventListener: () => {},
    removeEventListener: () => {}
};
global.setTimeout = (fn, ms) => { fn(); return 1; };
global.clearTimeout = () => {};

// ─── Mock SceneGraph Data ─────────────────────────────────────────────────────
function makeLayer(id, name, type, children = []) {
    return {
        id, name, type, visible: true, locked: false, children,
        markBoundsDirty() {}, markRenderDirty() {}
    };
}

const layerRect = makeLayer('rect1', 'Rectangle', 'VectorLayer');
const layerText = makeLayer('text1', 'Title Text', 'TextLayer');
const layerGroup = makeLayer('group1', 'Group', 'FrameLayer', [layerRect, layerText]);
const page = { id: 'page1', children: [layerGroup] };
const projectState = {
    project: { pages: [page] },
    activePageId: 'page1'
};

class MockCommandManager {
    constructor() { this.history = []; }
    execute(cmd) { cmd.execute(); this.history.push(cmd); }
}

// ─── Tests ────────────────────────────────────────────────────────────────────
function runTests() {
    console.log("=== Running Layer Tree Tests ===");

    const sceneGraph = new SceneGraph(projectState);

    // Test 1: findParentOf
    const parent = sceneGraph.findParentOf('rect1');
    if (parent && parent.id === 'group1') {
        console.log("✅ SceneGraph.findParentOf correctly found parent");
    } else {
        console.error("❌ SceneGraph.findParentOf failed", parent);
    }

    // Test 2: reorderLayer (move rect1 to page level)
    sceneGraph.reorderLayer('rect1', 'page1', 0);
    const pageLayerIds = page.children.map(l => l.id);
    if (pageLayerIds.includes('rect1') && !layerGroup.children.find(l => l.id === 'rect1')) {
        console.log("✅ SceneGraph.reorderLayer moved layer correctly");
    } else {
        console.error("❌ SceneGraph.reorderLayer failed", page.children);
    }

    // Reset: move rect1 back
    sceneGraph.reorderLayer('rect1', 'group1', 0);

    // Test 3: RenameLayerCommand
    const cmdManager = new MockCommandManager();
    const renameCmd = new RenameLayerCommand(sceneGraph, 'rect1', 'New Name');
    cmdManager.execute(renameCmd);
    if (layerRect.name === 'New Name') {
        console.log("✅ RenameLayerCommand set new name");
    } else {
        console.error("❌ RenameLayerCommand failed");
    }
    renameCmd.undo();
    if (layerRect.name === 'Rectangle') {
        console.log("✅ RenameLayerCommand.undo restored old name");
    } else {
        console.error("❌ RenameLayerCommand.undo failed:", layerRect.name);
    }

    // Test 4: MoveLayerCommand with undo
    const moveCmd = new MoveLayerCommand(sceneGraph, 'rect1', 'page1', 0);
    cmdManager.execute(moveCmd);
    if (page.children.find(l => l.id === 'rect1')) {
        console.log("✅ MoveLayerCommand moved layer to page");
    } else {
        console.error("❌ MoveLayerCommand failed");
    }
    moveCmd.undo();
    if (!page.children.find(l => l.id === 'rect1') && layerGroup.children.find(l => l.id === 'rect1')) {
        console.log("✅ MoveLayerCommand.undo restored position");
    } else {
        console.error("❌ MoveLayerCommand.undo failed");
    }

    // Test 5: LayerTreeRenderer builds DOM
    const container = new MockElement('div');
    const callbacks = {
        onSelect: () => {}, onToggleExpand: () => {}, onToggleVisibility: () => {},
        onToggleLock: () => {}, onStartRename: () => {}, onStartDrag: () => {}
    };
    const renderer = new LayerTreeRenderer(container, callbacks);
    renderer.renderTree(page.children, new Set(), new Set());

    if (container.children.length > 0) {
        console.log(`✅ LayerTreeRenderer built ${container.children.length} item(s) in DOM`);
    } else {
        console.error("❌ LayerTreeRenderer built no DOM items");
    }

    console.log("=== Layer Tree Tests Completed ===");
}

runTests();
