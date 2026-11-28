import puppeteer from 'puppeteer-core';
const BASE = 'http://localhost:4173';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const routes = ['/', '/properties', '/buy', '/rent', '/featured', '/properties/prp-1', '/about', '/services', '/contact', '/sell', '/agents', '/privacy', '/nope', '/admin/login'];
const vp = process.argv[2] === 'mobile' ? { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { width: 1440, height: 900 };
const results = [];
for (const r of routes) {
  const page = await browser.newPage();
  await page.setViewport(vp);
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/images\.unsplash|ERR_|net::|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await page.goto(BASE + r, { waitUntil: 'networkidle0', timeout: 30000 }).catch((e) => errs.push('NAV ' + e.message));
  await new Promise((res) => setTimeout(res, r === '/' ? 3500 : 1200));
  const info = await page.evaluate(() => {
    const logos = [...document.querySelectorAll('img[data-logo]')].map((i) => ({ ok: i.complete && i.naturalWidth > 0, w: Math.round(i.getBoundingClientRect().width), h: Math.round(i.getBoundingClientRect().height), vis: i.getBoundingClientRect().width > 0 }));
    return { title: document.title, logos, overflowX: document.documentElement.scrollWidth > window.innerWidth + 1, canvas: !!document.querySelector('[data-hero-canvas]'), h1: document.querySelector('h1')?.getAttribute('aria-label') || document.querySelector('h1')?.textContent?.slice(0, 60) };
  });
  await page.screenshot({ path: `/home/claude/qa/shots/${process.argv[2] || 'desktop'}${r.replace(/\//g, '_') || '_home'}.png` });
  results.push({ r, ...info, errs });
  await page.close();
}
for (const x of results) console.log(JSON.stringify(x));
await browser.close();
