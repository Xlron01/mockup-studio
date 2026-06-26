import asyncio, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1400, 'height': 900})
        errors = []
        page.on('pageerror', lambda err: errors.append(f"PageError: {err.message}"))
        def handle_console(msg):
            if msg.type == 'error':
                errors.append(f"ConsoleError: {msg.text} at line {msg.location['lineNumber']}")
        page.on('console', handle_console)
        
        await page.goto('http://127.0.0.1:5000/mockup-studio')
        await page.wait_for_timeout(1000)
        
        # Inject a test layer
        await page.evaluate("""
            state.layers = [{
                id: 'test1', name: 'Test Image', type: 'image',
                x: 100, y: 100, width: 400, height: 300,
                opacity: 100, radius: 0, rotate: 0, scale: 1,
                frame: 'none', shadow: 'none', style: 'default',
                borderWidth: 0, borderColor: '#000000', lockRatio: false,
                radiusCorners: null
            }];
            state.selectedId = 'test1';
            renderAll();
        """)
        await page.wait_for_timeout(500)
        
        # Check right panel has Transform
        has_transform = await page.evaluate("document.getElementById('layerControls').innerHTML.includes('TRANSFORM')")
        print(f"Has TRANSFORM: {has_transform}")
        
        has_opacity = await page.evaluate("document.getElementById('layerControls').innerHTML.includes('lc_opacity')")
        print(f"Has opacity slider: {has_opacity}")
        
        has_radius = await page.evaluate("document.getElementById('layerControls').innerHTML.includes('lc_radius')")
        print(f"Has radius slider: {has_radius}")
        
        has_content = await page.evaluate("document.getElementById('layerControls').innerHTML.includes('CONTENT')")
        print(f"Has CONTENT section: {has_content}")
        
        has_frame = await page.evaluate("document.getElementById('layerControls').innerHTML.includes('FRAME')")
        print(f"Has FRAME section: {has_frame}")
        
        # Test text layer
        await page.evaluate("""
            state.layers = [{
                id: 'text1', name: 'Headline', type: 'text', textLayer: true,
                x: 100, y: 100, width: 400, height: 100,
                opacity: 100, radius: 0, rotate: 0, scale: 1,
                shadow: 'none', style: 'default', borderWidth: 0, borderColor: '#000000',
                color: '#ffffff', text: 'Hello World', fontFamily: 'Inter', fontWeight: '600',
                fontSize: 32, textAlign: 'left', lineHeight: 1.4, letterSpacing: 0
            }];
            state.selectedId = 'text1';
            renderAll();
        """)
        await page.wait_for_timeout(500)
        
        has_typography = await page.evaluate("document.getElementById('layerControls').innerHTML.includes('TYPOGRAPHY')")
        print(f"Has TYPOGRAPHY: {has_typography}")
        
        # Test deselect (canvas properties)
        await page.evaluate("state.selectedId = null; state.selectedIds = []; renderAll();")
        await page.wait_for_timeout(500)
        
        has_canvas = await page.evaluate("document.getElementById('layerControls').innerHTML.includes('CANVAS')")
        print(f"Has CANVAS section (no selection): {has_canvas}")
        
        if errors:
            print('\nErrors detected:')
            for e in errors:
                print(e)
        else:
            print('\nNo errors during interactions.')
        
        await browser.close()

if __name__ == '__main__':
    asyncio.run(main())
