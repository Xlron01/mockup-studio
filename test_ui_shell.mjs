import { EventBus } from './app/static/js/mockup-studio/core/events/EventBus.js';
import { Viewport } from './app/static/js/mockup-studio/core/viewport/Viewport.js';
import { ToolbarController } from './app/static/js/mockup-studio/ui/ToolbarController.js';
import { SidebarController } from './app/static/js/mockup-studio/ui/SidebarController.js';
import { InspectorController } from './app/static/js/mockup-studio/ui/InspectorController.js';
import { CanvasOverlayController } from './app/static/js/mockup-studio/ui/CanvasOverlayController.js';

// Simple Mocks for DOM
class MockElement {
    constructor(id) {
        this.id = id;
        this.classList = {
            classes: new Set(),
            add: (c) => this.classList.classes.add(c),
            remove: (c) => this.classList.classes.delete(c),
            contains: (c) => this.classList.classes.has(c)
        };
        this.listeners = {};
        this.style = {};
        this.children = [];
    }
    focus() {}
    addEventListener(event, fn) {
        if (!this.listeners[event]) this.listeners[event] = [];
        this.listeners[event].push(fn);
    }
    appendChild(el) {
        this.children.push(el);
        el.parentNode = this;
    }
    removeChild(el) {
        this.children = this.children.filter(e => e !== el);
        el.parentNode = null;
    }
    querySelector() {
        return null;
    }
}

global.document = {
    getElementById: (id) => new MockElement(id),
    createElement: (tag) => new MockElement(tag)
};

global.window = {
    devicePixelRatio: 2
};

// Mock ToolManager
class MockToolManager {
    constructor() {
        this.activeToolId = null;
    }
    setActiveTool(toolId) {
        this.activeToolId = toolId;
    }
}

function runTests() {
    console.log("=== Running UI Shell Tests ===");
    
    const eventBus = new EventBus();
    const toolManager = new MockToolManager();
    const viewport = new Viewport(eventBus);

    // 1. Test ToolbarController
    const toolbar = new ToolbarController(eventBus, toolManager, viewport);
    
    // Simulate core changing tool
    eventBus.emit('tool:changed', 'rectangle');
    if (!toolbar.buttons.rectangle.classList.contains('active')) {
        console.error("❌ ToolbarController failed to update active class");
    } else {
        console.log("✅ ToolbarController successfully listens to tool:changed");
    }

    // Simulate clicking toolbar button
    if (toolbar.buttons.text.listeners['click']) {
        toolbar.buttons.text.listeners['click'][0]();
        if (toolManager.activeToolId === 'text') {
            console.log("✅ ToolbarController successfully triggers toolManager.setActiveTool");
        } else {
            console.error("❌ ToolbarController failed to trigger setActiveTool");
        }
    }

    const mockAppContext = {
        sceneGraph: {
            findById: (id) => ({ id, name: id, type: 'FrameLayer', layout: { layoutMode: 'NONE' }, constraints: { horizontal: 'LEFT', vertical: 'TOP' } }),
            getActivePage: () => ({ id: 'page1', name: 'Page 1', children: [] }),
            styleManager: {}
        },
        selection: {
            getSelectedIds: () => ['layer1']
        },
        historyManager: {}
    };
    const sidebar = new SidebarController(eventBus, mockAppContext);
    const inspector = new InspectorController(eventBus, mockAppContext);
    
    let logged = false;
    const oldLog = console.log;
    console.log = (...args) => {
        if (args[0].includes('[Inspector] selection changed')) logged = true;
        oldLog(...args);
    };
    eventBus.emit('selection:changed', ['layer1']);
    console.log = oldLog;
    if (logged) {
        console.log("✅ InspectorController successfully listens to selection:changed");
    } else {
        console.error("❌ InspectorController failed to log selection change");
    }

    // 3. Test CanvasOverlayController
    const container = new MockElement('container');
    const overlay = new CanvasOverlayController(eventBus, container, viewport);

    const layer = { text: "Hello", style: { fill: "#f00" } };
    eventBus.emit('text:editing:start', { layer, position: { x: 100, y: 100 } });

    if (container.children.length === 1 && overlay.activeInput) {
        console.log("✅ CanvasOverlayController successfully spawned textarea on text:editing:start");
    } else {
        console.error("❌ CanvasOverlayController failed to spawn textarea");
    }

    eventBus.emit('text:editing:stop');
    if (container.children.length === 0 && overlay.activeInput === null) {
        console.log("✅ CanvasOverlayController successfully removed textarea on text:editing:stop");
    } else {
        console.error("❌ CanvasOverlayController failed to remove textarea");
    }

    console.log("=== UI Shell Tests Completed ===");
}

runTests();
