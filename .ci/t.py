import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(channel='chrome');pg=await b.new_page(viewport={'width':1250,'height':900});pg.on('pageerror',lambda e:print('ERR',e))
    await pg.goto('http://127.0.0.1:4317/',wait_until='domcontentloaded');await pg.wait_for_timeout(3000);await pg.screenshot(path='out/a.png')
    import time;t0=time.time();await pg.fill('#q','치와와');await pg.click('#direct')
    try: await pg.wait_for_selector('#make:not([hidden])',timeout=120000)
    except Exception as e: print('FAIL',e)
    print('SEC',round(time.time()-t0,1));
    for k in range(150):
      n=await pg.evaluate('(window.__t?.deck||{}).slides?.filter(x=>x.img).length')
      if await pg.evaluate("!document.querySelector('#msg')?.innerText.includes('찾는')") and k>2: break
      await pg.wait_for_timeout(1000)
    print('PHOTOS_SEC',round(time.time()-t0,1));await pg.wait_for_timeout(2500);print('MSG',await pg.inner_text('#msg'));await pg.screenshot(path='out/b.png');await pg.set_viewport_size({'width':2400,'height':1400});await pg.wait_for_timeout(1500);await pg.locator('#strip').screenshot(path='out/c.png')
    await b.close()
asyncio.run(main())
