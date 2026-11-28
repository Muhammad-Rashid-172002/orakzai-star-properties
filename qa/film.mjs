import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errs = [];
for (const [tag, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
  const page = await browser.newPage(); await page.setViewport(vp);
  page.on('pageerror', (e) => errs.push(tag + ' ' + e.message));
  page.on('console', (m) => m.type() === 'error' && !/Failed to load resource.*(unsplash|tunnel)/i.test(m.text()) && errs.push(tag + ' ' + m.text()));
  await page.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' }); await sleep(2500);
  const mode = await page.$eval('[data-hero]', (e) => e.dataset.heroMode);
  const times = [];
  for (const y of [0, 700, 1400, 2100, 2800, 3300]) {
    await page.evaluate(async (y) => { const s = scrollY; for (let i = 1; i <= 8; i++) { scrollTo(0, s + ((y - s) * i) / 8); await new Promise((r) => setTimeout(r, 80)); } }, y);
    await sleep(1500);
    times.push(await page.$eval('[data-hero-video]', (v) => +v.currentTime.toFixed(2)).catch(() => null));
    if (tag === 'desktop') await page.screenshot({ path: `/home/claude/qa/shots/film_${y}.png` });
  }
  if (tag === 'mobile') await page.screenshot({ path: `/home/claude/qa/shots/film_mobile.png` });
  console.log(tag, mode, 'video times at scroll stops:', times.join(', '));
  await page.close();
}
console.log('ERRORS', errs.length ? errs.join('\n') : 'none');
await browser.close();
