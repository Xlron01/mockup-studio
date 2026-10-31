import { RendererPipeline } from './app/static/js/mockup-studio/core/rendering/RendererPipeline.js';
import { Viewport } from './app/static/js/mockup-studio/core/viewport/Viewport.js';
import { SceneGraph } from './app/static/js/mockup-studio/core/document/SceneGraph.js';
import { SelectionManager } from './app/static/js/mockup-studio/core/selection/SelectionManager.js';
import { EvaluationEngine } from './app/static/js/mockup-studio/core/eval/EvaluationEngine.js';
import { FrameLayer } from './app/static/js/mockup-studio/core/document/layers/FrameLayer.js';
import { TextLayer } from './app/static/js/mockup-studio/core/document/layers/TextLayer.js';
import { VectorLayer } from './app/static/js/mockup-studio/core/document/layers/VectorLayer.js';
import { ImageLayer } from './app/static/js/mockup-studio/core/document/layers/ImageLayer.js';
import { CanvasStyleResolver } from './app/static/js/mockup-studio/core/rendering/CanvasStyleResolver.js';

// --- Mocks ---
class MockEventBus { emit() {} }

class MockCanvasContext {
    constructor() {
        this.canvas = { width: 800, height: 600 };
        this.calls = [];
    }
    save() { this.calls.push('save'); }
    restore() { this.calls.push('restore'); }
    setTransform(a, b, c, d, tx, ty) { this.calls.push(`setTransform(${a},${b},${c},${d},${tx},${ty})`); }
    clearRect() { this.calls.push('clearRect'); }
    beginPath() { this.calls.push('beginPath'); }
    rect() { this.calls.push('rect'); }
    fillRect() { this.calls.push('fillRect'); }
    strokeRect() { this.calls.push('strokeRect'); }
    roundRect() { this.calls.push('roundRect'); }
    clip() { this.calls.push('clip'); }
    fill() { this.calls.push('fill'); }
    stroke() { this.calls.push('stroke'); }
    fillText() { this.calls.push('fillText'); }
    ellipse() { this.calls.push('ellipse'); }
    moveTo() { this.calls.push('moveTo'); }
    lineTo() { this.calls.push('lineTo'); }
    closePath() { this.calls.push('closePath'); }
}

class MockCanvas {
    constructor() {
        this.width = 800;
        this.height = 600;
        this.ctx = new MockCanvasContext();
    }
    getContext() { return this.ctx; }
}

function runTests() {
    console.log('--- Running Rendering Pipeline Tests ---');

    const canvas = new MockCanvas();
    const viewport = new Viewport(new MockEventBus());
    const selection = new SelectionManager(new MockEventBus());
    
    // Create a mock project state that SceneGraph expects
    const rootLayer = new FrameLayer('root');
    rootLayer.width = 800;
    rootLayer.height = 600;
    const projectState = {
        project: {
            pages: [
                { id: 'page1', children: [rootLayer] }
            ]
        },
        activePageId: 'page1'
    };
    
    const sceneGraph = new SceneGraph(projectState);
    const mockProfiler = { recordTime: () => {}, increment: () => {} };
    const evalEngine = new EvaluationEngine(sceneGraph, mockProfiler);
    
    const pipeline = new RendererPipeline(
        canvas, 
        viewport, 
        new CanvasStyleResolver(), 
        sceneGraph, 
        selection, 
        evalEngine
    );
    evalEngine.renderer = pipeline; // Connect them!

    // TEST 1: Initial Render
    console.log('\nTEST 1: Initial Render');
    rootLayer.markTransformDirty(); 
    rootLayer.markRenderDirty();
    
    // Create some semantic layers
    const rect = new VectorLayer('rect1');
    rect.width = 100; rect.height = 100;
    const text = new TextLayer('text1');
    text.width = 200; text.height = 50;
    const img = new ImageLayer('img1');
    img.width = 150; img.height = 150;
    
    rootLayer.addChild(rect);
    rootLayer.addChild(text);
    rootLayer.addChild(img);
    
    evalEngine.update();
    
    console.log(`Render calls: ${pipeline.renderCount}`);
    if (pipeline.renderCount === 0) throw new Error("Pipeline didn't render!");
    console.log('Context commands length:', canvas.ctx.calls.length);
    if (canvas.ctx.calls.length === 0) throw new Error("No context commands recorded!");

    // TEST 2: Dirty Checking
    console.log('\nTEST 2: Dirty Checking');
    const commandsBefore = canvas.ctx.calls.length;
    evalEngine.update();
    if (canvas.ctx.calls.length > commandsBefore) throw new Error("Rendered when not dirty!");
    console.log('Did not render unnecessarily.');

    // TEST 3: Render on viewport change
    console.log('\nTEST 3: Render on viewport change');
    viewport.panX = 10;
    viewport.isDirty = true;
    pipeline.render(rootLayer);
    if (canvas.ctx.calls.length === commandsBefore) throw new Error("Did not render when viewport dirty!");
    console.log('Rendered successfully on viewport change.');

    // TEST 4: Selection rendering
    console.log('\nTEST 4: Selection Box Rendering');
    canvas.ctx.calls = []; // clear calls
    selection.select('rect1');
    viewport.isDirty = true; // force render
    pipeline.render(rootLayer);
    
    const hasMoveTo = canvas.ctx.calls.includes('moveTo');
    const hasLineTo = canvas.ctx.calls.includes('lineTo');
    if (!hasMoveTo || !hasLineTo) throw new Error("Selection box not rendered!");
    console.log('Selection box rendered successfully.');

    // TEST 5: Handles rendering
    console.log('\nTEST 5: Handles Rendering (1 item selected)');
    // Because selection length is 1, handles should draw small rects
    // Check if multiple 'rect' commands occurred (since 8 handles are drawn)
    const rectCount = canvas.ctx.calls.filter(c => c === 'rect').length;
    if (rectCount < 8) throw new Error("Handles not rendered properly!");
    console.log('Handles rendered successfully.');

    console.log('\n--- All Tests Passed ---');
}

runTests();
