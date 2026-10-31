import { Layer } from './app/static/js/mockup-studio/core/document/Layer.js';
import { Page } from './app/static/js/mockup-studio/core/document/Page.js';
import { ProjectState } from './app/static/js/mockup-studio/core/state/ProjectState.js';
import { SceneGraph } from './app/static/js/mockup-studio/core/document/SceneGraph.js';
import { EvaluationEngine } from './app/static/js/mockup-studio/core/eval/EvaluationEngine.js';
import { profiler } from './app/static/js/mockup-studio/core/eval/PerformanceProfiler.js';

console.log("=== Testing Geometry Evaluation & Dirty Flag Engine (Phase 3) ===");

let passed = 0;
let failed = 0;

function assert(condition, message) {
    if (condition) {
        console.log(`✅ ${message}`);
        passed++;
    } else {
        console.error(`❌ FAILED: ${message}`);
        failed++;
    }
}

// Dummy Renderer to test pipeline
class DummyRenderer {
    constructor() {
        this.renderCount = 0;
    }
    render(page) {
        this.renderCount++;
    }
}

try {
    // 1. Setup Architecture
    const project = { pages: [new Page('page-1', 'Main Page')] };
    const projectState = new ProjectState(project);
    projectState.activePageId = 'page-1'; // Ensure SceneGraph finds the page
    const sceneGraph = new SceneGraph(projectState);
    const renderer = new DummyRenderer();
    const evalEngine = new EvaluationEngine(sceneGraph, profiler, renderer);

    // 2. Setup Layer Hierarchy
    const rootPage = sceneGraph.getActivePage();
    const parent = new Layer('parent', 'frame');
    const child = new Layer('child', 'rect');
    
    parent.addChild(child);
    rootPage.addLayer(parent);

    // Initial state: Both layers should have dirty transform/bounds flags (from constructor)
    assert(parent.isDirty(1), "Parent starts with Dirty Transform");
    assert(child.isDirty(1), "Child starts with Dirty Transform");

    // 3. First Evaluation (Should clean flags)
    evalEngine.update(); // Sync update for testing

    assert(!parent.isDirty(1), "Parent Transform is clean after update");
    assert(!child.isDirty(1), "Child Transform is clean after update");
    assert(profiler.counters.matricesUpdated === 2, "2 matrices updated initially");
    assert(renderer.renderCount === 1, "Renderer called once");

    // 4. Invalidation Test
    // Move the parent
    parent.transform.x = 50;
    parent.markTransformDirty(); // This marks parent and propagates to child correctly via the engine

    assert(parent.isDirty(1), "Parent marked dirty after move");
    assert(child.isDirty(1), "Child implicitly dirty because parent moved (propagated down)");

    // 5. Deferred Evaluation Test
    evalEngine.scheduleUpdate();
    
    assert(evalEngine.updatePending === true, "Update is pending in next frame");

    // Fast-forward frame
    setTimeout(() => {
        try {
            assert(evalEngine.updatePending === false, "Update resolved by frame scheduler");
            assert(!parent.isDirty(1), "Parent clean again");
            assert(!child.isDirty(1), "Child clean again");
            assert(profiler.counters.matricesUpdated === 4, "2 more matrices updated (Total 4)");
            assert(renderer.renderCount === 2, "Renderer called twice");

            profiler.printReport();
            
            console.log(`\nResults: ${passed} passed, ${failed} failed.`);
            if (failed > 0) process.exit(1);
        } catch (err) {
            console.error("❌ ASYNC TEST FAILED:", err);
            process.exit(1);
        }
    }, 50);

} catch (err) {
    console.error("❌ TEST FAILED WITH EXCEPTION:", err);
    process.exit(1);
}
