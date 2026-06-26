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
        
        # Screenshot 1: No selection (canvas properties)
        await page.evaluate("state.selectedId = null; state.selectedIds = []; renderAll();")
        await page.wait_for_timeout(300)
        await page.screenshot(path=r'c:\tmp\ss_canvas_props.png')
        print("Screenshot 1: Canvas properties (no selection)")
        
        # Screenshot 2: Regular image layer
        await page.evaluate("""
            state.layers = [{
                id: 'img1', name: 'Hero Image', type: 'image',
                x: 200, y: 150, width: 500, height: 350,
                opacity: 100, radius: 12, rotate: 0, scale: 1,
                frame: 'browser', shadow: 'md', style: 'glass_light',
                borderWidth: 2, borderColor: '#ffffff', lockRatio: true,
                radiusCorners: null, effects: [{type:'drop-shadow',enabled:true,offsetX:4,offsetY:8,blur:20,color:'#00000099'}]
            }];
            state.selectedId = 'img1';
            renderAll();
        """)
        await page.wait_for_timeout(400)
        await page.screenshot(path=r'c:\tmp\ss_image_layer.png')
        print("Screenshot 2: Image layer with effects")
        
        # Screenshot 3: Text layer (Typography)
        await page.evaluate("""
            state.layers = [{
                id: 'txt1', name: 'Headline', type: 'text', textLayer: true,
                x: 150, y: 200, width: 600, height: 120,
                opacity: 100, radius: 0, rotate: 0, scale: 1,
                shadow: 'none', style: 'default', borderWidth: 0, borderColor: '#000000',
                color: '#ffffff', text: 'Your headline here',
                fontFamily: 'Inter', fontWeight: '700',
                fontSize: 48, textAlign: 'center', lineHeight: 1.2, letterSpacing: -1,
                effects: []
            }];
            state.selectedId = 'txt1';
            renderAll();
        """)
        await page.wait_for_timeout(400)
        await page.screenshot(path=r'c:\tmp\ss_text_layer.png')
        print("Screenshot 3: Text layer (typography panel)")
        
        if errors:
            print('\nErrors:')
            for e in errors: print(e)
        else:
            print('\nAll clean.')
        
        await browser.close()

if __name__ == '__main__':
    asyncio.run(main())
