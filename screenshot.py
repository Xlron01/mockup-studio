import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={"width": 1400, "height": 900})
        
        errors = []
        page.on("pageerror", lambda err: errors.append(err.message))
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        
        await page.goto('http://127.0.0.1:5000/mockup-studio')
        await page.wait_for_selector('#layerControls')
        
        # Add a layer using the internal JS function
        await page.evaluate("""
            const id = newId();
            state.layers.push({
              id, frame: 'none', image: null,
              x: 100, y: 100,
              rotate: 0, scale: 1, width: 400, height: 300,
              z: state.layers.length + 1, locked: false,
              radius: 0, shadow: 'none', style: 'default',
              crop: { top: 0, right: 0, bottom: 0, left: 0 },
              borderWidth: 0, borderColor: '#000000',
              imageBox: null, opacity: 100, textLayer: false, text: '',
              fillColor: '#007bff', fillOpacity: 100, fillVisible: true,
              effects: [], hidden: false, name: 'Test Layer'
            });
            state.selectedId = id;
            state.selectedIds = [id];
            renderAll();
        """)
        
        await page.wait_for_timeout(500)
        await page.screenshot(path='c:/tmp/screenshot_layer.png')
        
        # Clear selection
        await page.evaluate("""
            state.selectedId = 'BG';
            state.selectedIds = [];
            renderAll();
        """)
        
        await page.wait_for_timeout(500)
        await page.screenshot(path='c:/tmp/screenshot_canvas.png')
        
        await browser.close()
        
        if errors:
            print("Errors detected:")
            for e in errors:
                print(e)
        else:
            print("No JS errors detected.")

if __name__ == '__main__':
    asyncio.run(main())
