import { Viewport } from './app/static/js/mockup-studio/core/viewport/Viewport.js';

console.log("=== Testing Viewport Math (Phase 1) ===");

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

function assertApprox(a, b, message, epsilon = 0.001) {
    if (Math.abs(a - b) < epsilon) {
        console.log(`✅ ${message}`);
        passed++;
    } else {
        console.error(`❌ FAILED: ${message} (Expected ~${b}, got ${a})`);
        failed++;
    }
}

try {
    const vp = new Viewport();
    vp.setScreenDimensions(800, 600);

    // Test 1: Identity transformation
    const w1 = vp.screenToWorld(100, 150);
    assert(w1.x === 100 && w1.y === 150, "Identity ScreenToWorld works");

    const s1 = vp.worldToScreen(w1.x, w1.y);
    assertApprox(s1.x, 100, "Identity WorldToScreen X works");
    assertApprox(s1.y, 150, "Identity WorldToScreen Y works");

    // Test 2: Panned transformation
    vp.panX = 200;
    vp.panY = 100;
    // Screen (200, 100) should be World (0, 0)
    const w2 = vp.screenToWorld(200, 100);
    assertApprox(w2.x, 0, "Panned ScreenToWorld X");
    assertApprox(w2.y, 0, "Panned ScreenToWorld Y");

    // Test 3: Zoom and Pan transformation
    vp.reset();
    vp.zoom = 2.0; // 200% zoom
    vp.panX = -100; // shifted left
    // Screen (100, 100) -> World ( (100 - -100) / 2 ) = 100
    const w3 = vp.screenToWorld(100, 100);
    assertApprox(w3.x, 100, "Zoom/Pan ScreenToWorld X");
    
    // World (100, 100) -> Screen ( (100 * 2) - 100 ) = 100
    const s3 = vp.worldToScreen(100, 100);
    assertApprox(s3.x, 100, "Zoom/Pan WorldToScreen X");

    // Test 4: Reversibility (Crucial Math Property)
    const randomScreenX = Math.random() * 1000;
    const randomScreenY = Math.random() * 1000;
    const worldP = vp.screenToWorld(randomScreenX, randomScreenY);
    const screenP = vp.worldToScreen(worldP.x, worldP.y);
    assertApprox(screenP.x, randomScreenX, "Reversibility X holds");
    assertApprox(screenP.y, randomScreenY, "Reversibility Y holds");

    // Test 5: Zoom At Point
    vp.reset();
    vp.setScreenDimensions(1000, 1000);
    
    // Put mouse at (500, 500). World is (500, 500).
    const preZoomWorld = vp.screenToWorld(500, 500);
    
    // Zoom in by 2x
    vp.zoomAtPoint(2.0, 500, 500);
    
    // After zoom, the screen point (500, 500) MUST STILL BE the same world point (500, 500)
    const postZoomWorld = vp.screenToWorld(500, 500);
    assertApprox(postZoomWorld.x, preZoomWorld.x, "ZoomAtPoint X anchor holds");
    assertApprox(postZoomWorld.y, preZoomWorld.y, "ZoomAtPoint Y anchor holds");

    // Test 6: Fit to Screen
    vp.reset();
    vp.setScreenDimensions(800, 600);
    
    // We have a frame at World (0, 0) of size (2000, 1000)
    vp.fitToScreen(0, 0, 2000, 1000, 0); // No padding
    
    // It should constrain by width. 800 / 2000 = 0.4 zoom
    assertApprox(vp.zoom, 0.4, "FitToScreen calculates correct zoom");
    
    // Center of world (1000, 500) should now map to center of screen (400, 300)
    const centerScreen = vp.worldToScreen(1000, 500);
    assertApprox(centerScreen.x, 400, "FitToScreen centers X");
    assertApprox(centerScreen.y, 300, "FitToScreen centers Y");

    console.log(`\nResults: ${passed} passed, ${failed} failed.`);
    if (failed > 0) process.exit(1);
} catch (err) {
    console.error("❌ TEST FAILED WITH EXCEPTION:", err);
    process.exit(1);
}
