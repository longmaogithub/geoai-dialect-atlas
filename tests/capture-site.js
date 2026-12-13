const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:8000', { waitUntil: 'networkidle' });
  await page.screenshot({ path: 'output/site-overview.png', fullPage: false });
  await page.click('#zoomIn');
  await page.click('#zoomIn');
  await page.click('#zoomIn');
  await page.screenshot({ path: 'output/site-evidence-layer.png', fullPage: false });
  console.log(await page.title());
  console.log('timeline period buttons', await page.locator('.timeline button').count());
  console.log('time slider', await page.locator('#timeSlider, #timeReadout').count());
  console.log('regions', await page.locator('.region-shape').count());
  console.log('evidence dots', await page.locator('.evidence-dot').count());
  console.log('zoom', await page.locator('#zoomState').textContent());
  await browser.close();
})();
