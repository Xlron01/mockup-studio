/**
 * test_deployment.mjs
 * Phase 17: Deployment Integration Tests
 * Run with: node test_deployment.mjs
 */

import { Layer } from './app/static/js/mockup-studio/core/document/Layer.js';
import { StyleManager } from './app/static/js/mockup-studio/core/designsystem/StyleManager.js';
import { Style } from './app/static/js/mockup-studio/core/designsystem/Style.js';
import { CodeExportEngine } from './app/static/js/mockup-studio/core/export/CodeExportEngine.js';
import { DeploymentEngine } from './app/static/js/mockup-studio/core/deployment/DeploymentEngine.js';
import { ZipExportProvider } from './app/static/js/mockup-studio/core/deployment/providers/ZipExportProvider.js';
import { VercelProvider } from './app/static/js/mockup-studio/core/deployment/providers/VercelProvider.js';
import crypto from 'crypto';

let passed = 0, failed = 0;
function assert(condition, message) {
    if (condition) { console.log(`  ✅ PASS: ${message}`); passed++; }
    else { console.error(`  ❌ FAIL: ${message}`); failed++; }
}

// ─── Setup ────────────────────────────────────────────────────────────────────
class MockEventBus { emit() {} on() {} }
const styleManager = new StyleManager(new MockEventBus());
styleManager.addStyle(new Style(crypto.randomUUID(), 'Primary Color', 'COLOR', '#4F46E5'));

const exportEngine = new CodeExportEngine(styleManager);
const deployEngine = new DeploymentEngine(exportEngine);

// Build a test frame
function buildTestFrame() {
    const frame = new Layer('frame1', 'FrameLayer', 'Hero Section');
    frame.layout = {
        layoutMode: 'COLUMN',
        itemSpacing: 24,
        paddingTop: 48, paddingRight: 64, paddingBottom: 48, paddingLeft: 64,
        primaryAxisAlignItems: 'CENTER',
        crossAxisAlignItems: 'CENTER'
    };
    frame.style = { fill: '#FFFFFF' };

    const title = new Layer('title1', 'TextLayer', 'Heading');
    title.text = 'Welcome to Mockup Studio';
    title.style = { fontSize: 48, fontWeight: 700, fill: '#111111' };

    const subtitle = new Layer('sub1', 'TextLayer', 'Subheading');
    subtitle.text = 'Design, prototype and deploy — all in one place.';
    subtitle.style = { fontSize: 20, fill: '#666666' };

    const cta = new Layer('cta1', 'FrameLayer', 'CTA Button');
    cta.style = { fill: '#4F46E5' };
    cta.boundStyles = { fill: styleManager.getAllStyles()[0].id };

    frame.children = [title, subtitle, cta];
    return frame;
}

// ─── 1. Provider Registration ─────────────────────────────────────────────────
console.log('\n📌 1. Provider Registration');
{
    const providers = deployEngine.getAvailableProviders();
    assert(providers.length === 2, 'Two providers registered (zip + vercel)');
    assert(providers.some(p => p.id === 'zip'), 'ZipExportProvider registered');
    assert(providers.some(p => p.id === 'vercel'), 'VercelProvider registered');
    assert(providers.find(p => p.id === 'zip').displayName === 'Export as ZIP', 'ZIP display name correct');
    assert(providers.find(p => p.id === 'vercel').displayName === 'Publish to Vercel', 'Vercel display name correct');
}

// ─── 2. ZIP Provider ──────────────────────────────────────────────────────────
console.log('\n📌 2. ZIP Export Provider');
{
    const frame = buildTestFrame();
    const result = await deployEngine.deploy(frame, 'zip', { projectName: 'test-project' });

    assert(result.success === true, 'ZIP deploy succeeds');
    assert(result.url === null, 'ZIP has no live URL');
    assert(result.files !== null, 'ZIP result has files map');
    assert('index.html' in result.files, 'ZIP contains index.html');
    assert('styles.css' in result.files, 'ZIP contains styles.css');
    assert(result.files['index.html'].includes('<!DOCTYPE html>'), 'HTML is valid');
    assert(result.files['styles.css'].includes('display: flex;'), 'CSS contains flex');
    assert(result.files['styles.css'].includes('--primary-color:'), 'CSS contains CSS variable');
    assert(result.providerId === 'zip', 'Result has correct providerId');
    assert(typeof result.timestamp === 'string', 'Result has timestamp');
}

// ─── 3. Vercel Provider (Mock) ────────────────────────────────────────────────
console.log('\n📌 3. Vercel Provider (Mock)');
{
    const frame = buildTestFrame();
    const result = await deployEngine.deploy(frame, 'vercel', { mock: true, projectName: 'hero-section' });

    assert(result.success === true, 'Vercel mock deploy succeeds');
    assert(typeof result.url === 'string', 'Vercel result has a URL');
    assert(result.url.startsWith('https://hero-section-'), 'URL starts with project slug');
    assert(result.url.endsWith('.vercel.app'), 'URL ends with .vercel.app');
    assert(result.providerId === 'vercel', 'Result has correct providerId');
    assert(result.files !== null, 'Result includes file contents');
    assert('index.html' in result.files, 'Vercel result includes index.html');
}

// ─── 4. Unknown Provider ──────────────────────────────────────────────────────
console.log('\n📌 4. Unknown Provider Error Handling');
{
    let threw = false;
    try {
        await deployEngine.deploy(buildTestFrame(), 'github-pages');
    } catch (e) {
        threw = true;
        assert(e.message.includes('github-pages'), 'Error message names unknown provider');
    }
    assert(threw, 'Throws on unknown providerId');
}

// ─── 5. Custom Provider Registration ─────────────────────────────────────────
console.log('\n📌 5. Custom Provider Registration');
{
    class TestProvider extends (await import('./app/static/js/mockup-studio/core/deployment/providers/BaseDeploymentProvider.js')).BaseDeploymentProvider {
        get id() { return 'test-provider'; }
        get displayName() { return 'Test Provider'; }
        async deploy(exportResult) {
            return { success: true, url: 'https://test.example.com', providerId: this.id };
        }
    }

    deployEngine.registerProvider(new TestProvider());
    const providers = deployEngine.getAvailableProviders();
    assert(providers.some(p => p.id === 'test-provider'), 'Custom provider registered');
    assert(providers.length === 3, 'Total providers now 3');

    const frame = buildTestFrame();
    const result = await deployEngine.deploy(frame, 'test-provider');
    assert(result.success === true, 'Custom provider deploy succeeds');
    assert(result.url === 'https://test.example.com', 'Custom provider returns correct URL');
}

// ─── Summary ──────────────────────────────────────────────────────────────────
console.log('\n' + '─'.repeat(50));
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed === 0) {
    console.log('🎉 All Deployment Engine tests passed!');
} else {
    console.log('⚠️  Some tests failed. Please review the output above.');
    process.exit(1);
}
