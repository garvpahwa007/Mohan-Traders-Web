import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://localhost:3100';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const out = {};
for (const [name, opts] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
  const p = await browser.newPage();
  await p.setViewport(opts);
  await p.evaluateOnNewDocument(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await p.goto(BASE + '/', { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 2500));
  for (let y = 0; y < 6000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await new Promise((r) => setTimeout(r, 120)); }
  await p.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 800));
  out[name + '_cls'] = await p.evaluate(() => window.__cls);
  const hero = await p.evaluate(() => { const h = document.querySelector('#hero-heading'); const cs = getComputedStyle(h); return { color: cs.color, size: cs.fontSize }; });
  out[name + '_hero_h1'] = hero;
  await p.close();
}
const rm = await browser.newPage();
await rm.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await rm.setViewport({ width: 1440, height: 900 });
await rm.goto(BASE + '/', { waitUntil: 'load' });
await new Promise((r) => setTimeout(r, 1200));
out.reduced_motion_video_count = await rm.evaluate(() => document.querySelectorAll('video').length);
out.poster_img_count = await rm.evaluate(() => document.querySelectorAll('img[src*="hero-poster"]').length);
await browser.close();
console.log(JSON.stringify(out, null, 2));
