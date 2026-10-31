/**
 * test_export.mjs
 * Phase 15.5: Code Export Engine Tests
 */

import { Layer } from './app/static/js/mockup-studio/core/document/Layer.js';
import { StyleManager } from './app/static/js/mockup-studio/core/designsystem/StyleManager.js';
import { Style } from './app/static/js/mockup-studio/core/designsystem/Style.js';
import { CodeExportEngine } from './app/static/js/mockup-studio/core/export/CodeExportEngine.js';

let passed = 0, failed = 0;
function assert(condition, message) {
    if (condition) { console.log(`  ✅ PASS: ${message}`); passed++; }
    else { console.error(`  ❌ FAIL: ${message}`); failed++; }
}

class MockEventBus { emit() {} on() {} }
import crypto from 'crypto';
const styleManager = new StyleManager(new MockEventBus());
styleManager.addStyle(new Style(crypto.randomUUID(), 'Primary Color', 'COLOR', '#FF5733'));
const primaryColorId = styleManager.getAllStyles()[0].id;

const engine = new CodeExportEngine(styleManager);

// ─── 1. Explicit Auto Layout ──────────────────────────────────────────────────
console.log('\n📌 1. Explicit Auto Layout');
{
    const frame = new Layer('f1', 'FrameLayer', 'Navbar');
    frame.layout = {
        layoutMode: 'ROW',
        itemSpacing: 16,
        paddingTop: 12, paddingRight: 24, paddingBottom: 12, paddingLeft: 24,
        primaryAxisAlignItems: 'SPACE_BETWEEN',
        crossAxisAlignItems: 'CENTER'
    };
    frame.style = { fill: '#ffffff' };
    
    const logo = new Layer('logo', 'TextLayer', 'Logo');
    logo.text = 'My Logo';
    logo.style = { fontSize: 18, fontWeight: 'bold' };

    const button = new Layer('btn', 'FrameLayer', 'Button CTA');
    button.boundStyles = { fill: primaryColorId };
    button.style = { fill: '#FF5733' }; // Should use variable

    frame.children = [logo, button];

    const result = engine.exportFrame(frame);
    console.log(result.css);
    assert(result.css.includes('display: flex;'), 'Uses flexbox');
    assert(result.css.includes('flex-direction: row;'), 'Row direction');
    assert(result.css.includes('justify-content: space-between;'), 'Justify Space Between');
    assert(result.css.includes('align-items: center;'), 'Align Center');
    assert(result.css.includes('padding: 12px 24px 12px 24px;'), 'Padding included');
    
    // CSS Variables check
    assert(result.css.includes(':root'), 'CSS Variables root exists');
    assert(result.css.includes('--primary-color: #FF5733;'), 'Variable defined');
    assert(result.css.includes('background-color: var(--primary-color);'), 'Variable used in button');
    
    // HTML check
    assert(result.html.includes('class="navbar"'), 'Class generated correctly');
    assert(result.html.includes('class="logo"'), 'Text child class generated');
    assert(result.html.includes('My Logo'), 'Text content inserted');
}

// ─── 2. Layout Inference (Row) ────────────────────────────────────────────────
console.log('\n📌 2. Layout Inference (Row)');
{
    const frame = new Layer('f2', 'FrameLayer', 'Toolbar');
    
    const icon1 = new Layer('i1', 'VectorLayer', 'Icon 1');
    icon1.x = 10; icon1.y = 10; icon1.width = 24; icon1.height = 24;
    icon1._cachedWorldBounds = { minX: 10, minY: 10, maxX: 34, maxY: 34 };

    const icon2 = new Layer('i2', 'VectorLayer', 'Icon 2');
    icon2.x = 44; icon2.y = 10; icon2.width = 24; icon2.height = 24;
    icon2._cachedWorldBounds = { minX: 44, minY: 10, maxX: 68, maxY: 34 };

    const icon3 = new Layer('i3', 'VectorLayer', 'Icon 3');
    icon3.x = 78; icon3.y = 10; icon3.width = 24; icon3.height = 24;
    icon3._cachedWorldBounds = { minX: 78, minY: 10, maxX: 102, maxY: 34 };

    frame.children = [icon1, icon2, icon3];

    const result = engine.exportFrame(frame);
    assert(result.css.includes('display: flex;'), 'Inferred Flexbox');
    assert(result.css.includes('flex-direction: row;'), 'Inferred Row');
    assert(result.css.includes('gap: 10px;'), 'Inferred Gap (44 - 34 = 10)');
    assert(result.css.includes('align-items: center;') || result.css.includes('align-items: flex-start;'), 'Inferred Alignment');
}

// ─── 3. Layout Inference (Absolute Fallback due to Overlap) ───────────────────
console.log('\n📌 3. Absolute Fallback (Overlap)');
{
    const frame = new Layer('f3', 'FrameLayer', 'Card');
    
    const img = new Layer('img1', 'ImageLayer', 'Background');
    img.x = 0; img.y = 0; img.width = 100; img.height = 100;
    img._cachedWorldBounds = { minX: 0, minY: 0, maxX: 100, maxY: 100 };

    const badge = new Layer('b1', 'VectorLayer', 'Badge');
    badge.x = 80; badge.y = -10; badge.width = 20; badge.height = 20;
    badge._cachedWorldBounds = { minX: 80, minY: -10, maxX: 100, maxY: 10 };

    frame.children = [img, badge];

    const result = engine.exportFrame(frame);
    assert(!result.css.includes('display: flex;'), 'Did not use flex due to overlap');
    assert(result.css.includes('position: absolute;'), 'Used absolute positioning');
    
    // Check that children have correct absolute positions
    assert(result.css.includes('left: 80px;'), 'Badge X positioned correctly');
    assert(result.css.includes('top: -10px;'), 'Badge Y positioned correctly');
}

// ─── Summary ──────────────────────────────────────────────────────────────────
console.log('\n' + '─'.repeat(50));
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed === 0) {
    console.log('🎉 All Code Export Engine tests passed!');
} else {
    console.log('⚠️  Some tests failed. Please review the output above.');
    process.exit(1);
}
