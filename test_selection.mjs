import { Layer } from './app/static/js/mockup-studio/core/document/Layer.js';
import { Page } from './app/static/js/mockup-studio/core/document/Page.js';
import { SceneGraphTraversal } from './app/static/js/mockup-studio/core/document/SceneGraphTraversal.js';
import { HitTestingEngine } from './app/static/js/mockup-studio/core/geometry/HitTestingEngine.js';
import { Vector2 } from './app/static/js/mockup-studio/core/math/Vector2.js';
import { Rect } from './app/static/js/mockup-studio/core/math/Rect.js';
import { SelectionManager } from './app/static/js/mockup-studio/core/selection/SelectionManager.js';
import { SceneGraph } from './app/static/js/mockup-studio/core/document/SceneGraph.js';
import { EvaluationEngine } from './app/static/js/mockup-studio/core/eval/EvaluationEngine.js';

console.log("=== Testing Selection & Hit Testing Engine (Phase 2) ===");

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

try {
    // 1. Setup Document
    const page = new Page('page-1', 'Main Page');
    
    // Parent Group (shifted by 100, 100)
    const group = new Layer('group-1', 'group', 'Group 1');
    group.transform.x = 100;
    group.transform.y = 100;
    page.addLayer(group);

    // Child Layer (shifted by 50, 50 local -> 150, 150 world)
    const child = new Layer('child-1', 'rect', 'Child Rect');
    child.transform.x = 50;
    child.transform.y = 50;
    child.width = 100;
    child.height = 100;
    group.addChild(child);

    // Hidden Layer
    const hiddenLayer = new Layer('hidden-1', 'rect', 'Hidden Rect');
    hiddenLayer.transform.x = 100;
    hiddenLayer.transform.y = 100;
    hiddenLayer.width = 100;
    hiddenLayer.height = 100;
    hiddenLayer.visible = false;
    page.addLayer(hiddenLayer);

    // Locked Layer
    const lockedLayer = new Layer('locked-1', 'rect', 'Locked Rect');
    lockedLayer.transform.x = 200;
    lockedLayer.transform.y = 200;
    lockedLayer.width = 100;
    lockedLayer.height = 100;
    lockedLayer.locked = true;
    page.addLayer(lockedLayer);

    // Initialize SceneGraph and EvaluationEngine to compute world matrices
    const projectState = {
        project: {
            pages: [page]
        },
        activePageId: 'page-1'
    };
    const sceneGraph = new SceneGraph(projectState);
    const mockProfiler = { recordTime: () => {}, increment: () => {} };
    const evalEngine = new EvaluationEngine(sceneGraph, mockProfiler);
    evalEngine.update();

    // 2. Test SceneGraphTraversal
    const foundChild = SceneGraphTraversal.findById(page, 'child-1');
    assert(foundChild === child, "SceneGraphTraversal.findById works for nested elements");

    const visibleLayers = SceneGraphTraversal.findVisibleLayers(page);
    assert(visibleLayers.includes(child) && !visibleLayers.includes(hiddenLayer), "SceneGraphTraversal ignores hidden layers correctly");

    // 3. Test HitTesting Engine (Z-Index and Transforms)
    // child is at (150, 150) in world, size 100x100 -> bounds (150, 150) to (250, 250)
    let hit1 = HitTestingEngine.hitTestPoint(page, new Vector2(200, 200));
    assert(hit1 === child, "HitTesting resolves nested world coordinates properly");

    let hitMiss = HitTestingEngine.hitTestPoint(page, new Vector2(100, 100)); // Misses child, child starts at 150
    assert(hitMiss !== child, "HitTesting avoids out-of-bounds");

    // Hit Testing ignores hidden
    let hitHidden = HitTestingEngine.hitTestPoint(page, new Vector2(150, 150)); 
    // Point 150, 150 hits both hiddenLayer (100-200) and child (150-250). Since hiddenLayer is visible=false, it should hit child.
    assert(hitHidden === child, "HitTesting ignores hidden layers");

    // Hit Testing ignores locked
    let hitLocked = HitTestingEngine.hitTestPoint(page, new Vector2(250, 250));
    // Point 250,250 hits lockedLayer (200-300). Should return null or something else.
    // Wait, child is 150-250 (inclusive). So it might hit child. Let's test 280,280.
    let hitLocked2 = HitTestingEngine.hitTestPoint(page, new Vector2(280, 280));
    assert(hitLocked2 === null, "HitTesting ignores locked layers");

    // 4. Test Selection Bounds with Rotation
    const selManager = new SelectionManager();
    selManager.select('child-1');
    
    // Rotate child by 90 degrees
    child.transform.rotation = 90;
    child.markTransformDirty();
    evalEngine.update();
    // Child is at local 50,50. Rotated 90 around local origin (0,0).
    // Original local bounds: (0,0) to (100,100).
    // Rotated local corners: (0,0)->(0,0), (100,0)->(0,100), (100,100)->(-100,100), (0,100)->(-100,0)
    // World space base is +100, +100 from group, and local x,y is +50,+50.
    // So the bounds should fundamentally change.
    const bounds = selManager.getSelectionBounds(page, SceneGraphTraversal, Vector2, Rect);
    
    assert(bounds !== null, "SelectionManager calculates selection bounds");
    
    // Check that bounds encapsulate the rotation correctly
    // The minX should now be negative relative to the origin + translation.
    // Just a sanity check that width/height scale with rotation correctly.
    // Width should still be 100, Height 100 for a 90 deg rotation of a square.
    assert(Math.abs(bounds.width - 100) < 0.001, "Selection bounds width is correct after rotation");
    assert(Math.abs(bounds.height - 100) < 0.001, "Selection bounds height is correct after rotation");

    console.log(`\nResults: ${passed} passed, ${failed} failed.`);
    if (failed > 0) process.exit(1);

} catch (err) {
    console.error("❌ TEST FAILED WITH EXCEPTION:", err);
    process.exit(1);
}
