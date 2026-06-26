import asyncio
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1400, 'height': 900})
        
        errors = []
        page.on('pageerror', lambda err: errors.append(f"PageError: {err.message}\n{err.stack}"))
        
        def handle_console(msg):
            if msg.type == 'error':
                loc = msg.location
                errors.append(f"ConsoleError: {msg.text} at {loc['url']}:{loc['lineNumber']}:{loc['columnNumber']}")
        
        page.on('console', handle_console)
        
        await page.goto('http://127.0.0.1:5000/mockup-studio')
        await page.wait_for_timeout(1000)
        
        if errors:
            print('Errors detected during page load:')
            for e in errors:
                print(e)
        else:
            print('No JS errors during page load.')
            
        await browser.close()

if __name__ == '__main__':
    asyncio.run(main())
