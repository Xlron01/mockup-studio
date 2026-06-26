import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()
        
        errors = []
        page.on("pageerror", lambda err: errors.append('PageError: ' + err.stack))
        page.on("console", lambda msg: errors.append('ConsoleError: ' + msg.text) if msg.type == "error" else None)
        
        await page.goto('http://127.0.0.1:5000/mockup-studio')
        await page.wait_for_timeout(2000)
        
        if errors:
            print("Errors detected:")
            for e in errors:
                print(e)
        else:
            print("No JS errors detected.")
            
        await browser.close()

if __name__ == '__main__':
    asyncio.run(main())
