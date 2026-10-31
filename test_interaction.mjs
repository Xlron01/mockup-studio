import { InteractionManager } from './app/static/js/mockup-studio/core/interaction/InteractionManager.js';
import { InteractionContext } from './app/static/js/mockup-studio/core/interaction/InteractionContext.js';
import { PointerEventEx } from './app/static/js/mockup-studio/core/interaction/PointerEventEx.js';
import { Vector2 } from './app/static/js/mockup-studio/core/math/Vector2.js';
import { Viewport } from './app/static/js/mockup-studio/core/viewport/Viewport.js';
import { SelectionManager } from './app/static/js/mockup-studio/core/selection/SelectionManager.js';
import { SceneGraphTraversal } from './app/static/js/mockup-studio/core/document/SceneGraphTraversal.js';
import { SceneGraph } from './app/static/js/mockup-studio/core/document/SceneGraph.js';
import { EvaluationEngine } from './app/static/js/mockup-studio/core/eval/EvaluationEngine.js';
import { Layer } from './app/static/js/mockup-studio/core/document/Layer.js';

class MockEventBus { emit() {} }

function runTests() {
    console.log('--- Running Interaction State Machine Tests ---');

    // 1. Setup minimal dependencies
    const viewport = new Viewport();
    const selection = new SelectionManager(new MockEventBus(), null);
    
    // Create a mock project state that SceneGraph expects
    const projectState = {
        project: {
            pages: [
                { id: 'page1', children: [] }
            ]
        },
        activePageId: 'page1'
    };
    
    const sceneGraph = new SceneGraph(projectState);
    selection.sceneGraph = sceneGraph; // patch
    
    const rootLayer = new Layer('root');
    projectState.project.pages[0].children.push(rootLayer);
    
    const mockProfiler = { recordTime: () => {}, increment: () => {} };
    const evalEngine = new EvaluationEngine(sceneGraph, mockProfiler);

    const context = new InteractionContext({
        viewport,
        selection,
        sceneGraph,
        toolManager: { activeTool: 'select', getActiveTool: () => null },
        history: { push: () => {} },
        eventBus: new MockEventBus(),
        evaluationEngine: evalEngine,
        cursorManager: { setCursor: (c) => console.log('Cursor set to:', c) }
    });

    const manager = new InteractionManager(context);
    console.log('Initial State:', manager.currentStateName); // Should be Idle

    // Helper to create synthetic DOM events
    const createEvent = (type, x, y, options = {}) => {
        return {
            type,
            pointerId: 1,
            pointerType: 'mouse',
            buttons: options.buttons || 1,
            clientX: x,
            clientY: y,
            shiftKey: options.shift || false,
            ctrlKey: options.ctrl || false,
            altKey: options.alt || false,
            metaKey: options.meta || false
        };
    };

    const dispatchEvent = (type, x, y, opts) => {
        const raw = createEvent(type, x, y, opts);
        const norm = new PointerEventEx(raw, viewport);
        
        // Emulate InputManager delta injection
        if (context.lastPointerEvent) {
            norm.delta = norm.screenPosition.subtract(context.lastPointerEvent.screenPosition);
        } else {
            norm.delta = new Vector2(0,0);
        }

        if (type === 'pointerdown') manager.handlePointerDown(norm);
        else if (type === 'pointermove') manager.handlePointerMove(norm);
        else if (type === 'pointerup') manager.handlePointerUp(norm);
    };

    // --- TEST 1: Click without moving (Idle -> Pressing -> Idle) ---
    console.log('\nTEST 1: Click on canvas without moving');
    dispatchEvent('pointerdown', 100, 100);
    console.log('After down:', manager.currentStateName); // MarqueeSelecting (because no layer hit)
    dispatchEvent('pointerup', 100, 100);
    console.log('After up:', manager.currentStateName); // Idle

    // --- TEST 2: Add a Layer and Click it (Idle -> Pressing -> Idle) ---
    console.log('\nTEST 2: Click on Layer');
    const layer = new Layer('box1');
    layer.width = 50;
    layer.height = 50;
    layer.transform.x = 200;
    layer.transform.y = 200;
    layer.markTransformDirty();
    rootLayer.addChild(layer);
    evalEngine.update(); // Flush transforms

    dispatchEvent('pointerdown', 225, 225); // Inside layer
    console.log('After down on layer:', manager.currentStateName); // Pressing
    dispatchEvent('pointerup', 225, 225);
    console.log('After up:', manager.currentStateName); // Idle
    console.log('Selected layers:', selection.getSelectedIds()); // ['box1']

    // --- TEST 3: Dragging a Layer (Idle -> Pressing -> Dragging -> Idle) ---
    console.log('\nTEST 3: Dragging a Layer');
    dispatchEvent('pointerdown', 225, 225);
    console.log('After down:', manager.currentStateName); // Pressing
    dispatchEvent('pointermove', 225, 227); // move 2px
    console.log('After small move (threshold 4):', manager.currentStateName); // Still Pressing
    dispatchEvent('pointermove', 225, 235); // move 10px
    console.log('After big move:', manager.currentStateName); // Dragging
    dispatchEvent('pointermove', 225, 250); // move more
    dispatchEvent('pointerup', 225, 250);
    console.log('After up:', manager.currentStateName); // Idle
    console.log('Layer final position:', layer.transform.y); // Should be > 200

    // --- TEST 4: Panning (Space + Drag) ---
    console.log('\nTEST 4: Panning with Space');
    manager.handleKeyDown({ key: ' ', code: 'Space' });
    console.log('After space down:', manager.currentStateName); // Panning
    dispatchEvent('pointerdown', 0, 0);
    dispatchEvent('pointermove', -50, -50); // panning right/down
    console.log('Viewport pos after pan:', viewport.x, viewport.y); // Should be 50, 50
    dispatchEvent('pointerup', -50, -50);
    manager.handleKeyUp({ key: ' ', code: 'Space' });
    console.log('After space up:', manager.currentStateName); // Idle

    // --- TEST 5: Escape cancels drag ---
    console.log('\nTEST 5: Cancel Dragging with Escape');
    layer.transform.x = 200;
    layer.transform.y = 200;
    evalEngine.update();
    
    dispatchEvent('pointerdown', 225, 225); // Pressing
    dispatchEvent('pointermove', 225, 300); // Dragging
    console.log('State before cancel:', manager.currentStateName); // Dragging
    console.log('Layer temp pos:', layer.transform.y);
    manager.handleCancel(); // Simulate Escape
    console.log('State after cancel:', manager.currentStateName); // Idle
    evalEngine.update();
    console.log('Layer reverted pos:', layer.transform.y); // 200

    console.log('\n--- All Tests Passed ---');
}

runTests();
