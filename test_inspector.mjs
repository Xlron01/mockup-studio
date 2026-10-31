import { EventBus } from './app/static/js/mockup-studio/core/events/EventBus.js';
import { ChangePropertyCommand } from './app/static/js/mockup-studio/core/commands/ChangePropertyCommand.js';
import { InspectorController } from './app/static/js/mockup-studio/ui/InspectorController.js';

class MockElement {
    constructor(tag) {
        this.tag = tag;
        this.className = '';
        this.children = [];
        this.listeners = {};
        this.style = {};
        this.value = '';
    }
    appendChild(el) {
        this.children.push(el);
        el.parentNode = this;
    }
    removeChild(el) {
        this.children = this.children.filter(e => e !== el);
        el.parentNode = null;
    }
    addEventListener(event, fn) {
        if (!this.listeners[event]) this.listeners[event] = [];
        this.listeners[event].push(fn);
    }
    dispatchEvent(event) {
        if (this.listeners[event.type]) {
            this.listeners[event.type].forEach(fn => fn(event));
        }
    }
}

global.document = {
    getElementById: (id) => new MockElement(id),
    createElement: (tag) => new MockElement(tag)
};

class MockSceneGraph {
    constructor() {
        this.layers = {
            'rect1': { id: 'rect1', type: 'VectorLayer', x: 0, y: 0, width: 100, height: 100, style: { fill: '#000' }, markBoundsDirty: ()=>{}, markRenderDirty: ()=>{} },
            'text1': { id: 'text1', type: 'TextLayer', x: 10, y: 10, width: 50, height: 20, text: 'Hi', style: { fill: '#fff', fontFamily: 'Arial' }, markBoundsDirty: ()=>{}, markRenderDirty: ()=>{} }
        };
    }
    findById(id) {
        return this.layers[id];
    }
}

class MockCommandManager {
    constructor() {
        this.executedCommands = [];
    }
    execute(cmd) {
        cmd.execute();
        this.executedCommands.push(cmd);
    }
}

function runTests() {
    console.log("=== Running Inspector Tests ===");
    
    const eventBus = new EventBus();
    const sceneGraph = new MockSceneGraph();
    const commandManager = new MockCommandManager();
    const evaluationEngine = { scheduleUpdate: () => {} };
    
    const appContext = { eventBus, sceneGraph, commandManager, evaluationEngine };

    const inspector = new InspectorController(eventBus, appContext);

    // Test 1: Single Vector Selection
    eventBus.emit('selection:changed', ['rect1']);
    
    if (inspector.activeProviders.length === 2 && 
        inspector.activeProviders[0].constructor.name === 'TransformProvider' &&
        inspector.activeProviders[1].constructor.name === 'ShapeProvider') {
        console.log("✅ Inspector mounted Transform & Shape for VectorLayer");
    } else {
        console.error("❌ Inspector failed to mount correct providers for VectorLayer", inspector.activeProviders);
    }

    // Test 2: Single Text Selection
    eventBus.emit('selection:changed', ['text1']);
    
    if (inspector.activeProviders.length === 3 && 
        inspector.activeProviders[2].constructor.name === 'TextProvider') {
        console.log("✅ Inspector mounted Transform, Shape, & Text for TextLayer");
    } else {
        console.error("❌ Inspector failed to mount correct providers for TextLayer");
    }

    // Test 3: Mixed Selection
    eventBus.emit('selection:changed', ['rect1', 'text1']);
    
    if (inspector.activeProviders.length === 2 && 
        inspector.activeProviders[0].constructor.name === 'TransformProvider' &&
        inspector.activeProviders[1].constructor.name === 'ShapeProvider') {
        console.log("✅ Inspector mounted only Transform & Shape for Mixed Selection");
    } else {
        console.error("❌ Inspector failed to mount correct providers for Mixed Selection");
    }

    // Test 4: Provider Input updates value and uses Command
    eventBus.emit('selection:changed', ['rect1']);
    
    // Find the width input from TransformProvider
    // TransformProvider is activeProviders[0]
    const transformProvider = inspector.activeProviders[0];
    const widthInputRow = transformProvider.element.children[3]; // Header, X, Y, W
    const widthInput = widthInputRow.children[1]; // Label, Input
    
    // Simulate user typing a new width
    widthInput.value = '250';
    widthInput.dispatchEvent({ type: 'input', target: widthInput });
    widthInput.dispatchEvent({ type: 'change', target: widthInput });

    if (sceneGraph.layers['rect1'].width === 250) {
        console.log("✅ Provider successfully updated layer property");
    } else {
        console.error("❌ Provider failed to update layer property", sceneGraph.layers['rect1']);
    }

    if (commandManager.executedCommands.length === 1 && 
        commandManager.executedCommands[0] instanceof ChangePropertyCommand) {
        console.log("✅ Provider successfully used ChangePropertyCommand");
    } else {
        console.error("❌ Provider failed to use ChangePropertyCommand");
    }

    console.log("=== Inspector Tests Completed ===");
}

runTests();
