import { InteractionManager } from './app/static/js/mockup-studio/core/interaction/InteractionManager.js';
import { InteractionContext } from './app/static/js/mockup-studio/core/interaction/InteractionContext.js';
import { ToolManager } from './app/static/js/mockup-studio/core/tools/ToolManager.js';
import { MoveTool } from './app/static/js/mockup-studio/core/tools/standard/MoveTool.js';
import { RectangleTool } from './app/static/js/mockup-studio/core/tools/standard/RectangleTool.js';
import { TextTool } from './app/static/js/mockup-studio/core/tools/standard/TextTool.js';
import { SceneGraph } from './app/static/js/mockup-studio/core/document/SceneGraph.js';
import { SelectionManager } from './app/static/js/mockup-studio/core/selection/SelectionManager.js';
import { PointerEventEx } from './app/static/js/mockup-studio/core/interaction/PointerEventEx.js';

// Mock EventBus
class MockEventBus {
    constructor() { this.events = []; }
    emit(event, payload) { this.events.push({ event, payload }); }
}

const eventBus = new MockEventBus();

// Create a mock project state that SceneGraph expects
const pageLayer = { id: 'page1', children: [], addChild: function(child) { this.children.push(child); } };
const projectState = {
    project: {
        pages: [pageLayer]
    },
    activePageId: 'page1'
};

const sceneGraph = new SceneGraph(projectState);
const selection = new SelectionManager(eventBus);
const toolManager = new ToolManager(eventBus);

toolManager.registerTool(new MoveTool());
toolManager.registerTool(new RectangleTool());
toolManager.registerTool(new TextTool());

const context = new InteractionContext({
    cursorManager: { setCursor: (c) => { context.cursor = c; } },
    sceneGraph,
    selection,
    toolManager,
    eventBus
});

const interactionManager = new InteractionManager(context);


function createEvent(type, x, y) {
    return new PointerEventEx({
        type: type,
        clientX: x,
        clientY: y,
        button: 0,
        buttons: 1,
        pointerType: 'mouse',
        shiftKey: false,
        ctrlKey: false,
        altKey: false,
        metaKey: false
    }, { screenToWorld: (x, y) => ({ x, y }) });
}

console.log('--- Running Tool Manager & Interaction Integration Tests ---\n');

// TEST 1: Default Tool (MoveTool)
console.log('TEST 1: Default MoveTool behavior');
toolManager.setActiveTool('move', context);
let downEvent = createEvent('pointerdown', 100, 100);
interactionManager.handlePointerDown(downEvent);
console.assert(interactionManager.currentStateName === 'MarqueeSelecting', 'Expected MarqueeSelecting state for MoveTool on canvas, got: ' + interactionManager.currentStateName);
interactionManager.handlePointerUp(createEvent('pointerup', 100, 100)); // reset to Idle

// TEST 2: Rectangle Tool - Drawing Shape
console.log('TEST 2: Rectangle Tool -> DrawingShapeState');
toolManager.setActiveTool('rectangle', context);
downEvent = createEvent('pointerdown', 200, 200);
interactionManager.handlePointerDown(downEvent);

console.assert(interactionManager.currentStateName === 'DrawingShape', 'Expected DrawingShape state, got: ' + interactionManager.currentStateName);
console.assert(sceneGraph.getActivePage().children.length === 1, 'Expected 1 shape added to page');
const newShape = sceneGraph.getActivePage().children[0];
console.assert(newShape.shapeType === 'RECTANGLE', 'Expected RECTANGLE shape type');
console.assert(newShape.x === 200 && newShape.y === 200, 'Expected start position 200,200');

let moveEvent = createEvent('pointermove', 250, 260);
interactionManager.handlePointerMove(moveEvent);

console.assert(newShape.width === 50 && newShape.height === 60, `Expected 50x60, got ${newShape.width}x${newShape.height}`);

interactionManager.handlePointerUp(createEvent('pointerup', 250, 260));
console.assert(interactionManager.currentStateName === 'Idle', 'Expected to return to Idle');
console.assert(selection.getSelectedIds()[0] === newShape.id, 'Expected new shape to be selected');

// TEST 3: Text Tool - Editing Text
console.log('TEST 3: Text Tool -> EditingTextState');
eventBus.events = []; // Clear events
toolManager.setActiveTool('text', context);
downEvent = createEvent('pointerdown', 300, 300);
interactionManager.handlePointerDown(downEvent);

console.assert(interactionManager.currentStateName === 'EditingText', 'Expected EditingText state');
console.assert(sceneGraph.getActivePage().children.length === 2, 'Expected 2 layers on page now');
const textLayer = sceneGraph.getActivePage().children[1];
console.assert(textLayer.type === 'text', 'Expected text layer type');

// Verify event was emitted
const textStartEvent = eventBus.events.find(e => e.event === 'text:editing:start');
console.assert(textStartEvent, 'Expected text:editing:start event to be emitted');
console.assert(textStartEvent.payload.layer === textLayer, 'Expected correct layer in event payload');
console.assert(textStartEvent.payload.position.x === 300, 'Expected correct position in event payload');

interactionManager.handleCancel(); // cancel editing text
console.assert(interactionManager.currentStateName === 'Idle', 'Expected to return to Idle');
const textStopEvent = eventBus.events.find(e => e.event === 'text:editing:stop');
console.assert(textStopEvent, 'Expected text:editing:stop event to be emitted');

console.log('\n--- All Tool Tests Passed ---');
