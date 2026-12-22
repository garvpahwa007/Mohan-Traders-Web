import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://localhost:4703';
const widths = [320, 360, 375, 390, 412, 430, 768, 820, 1024, 1280, 1366, 1440, 1536, 1920];
const routes = ['/', '/about-us', '/sugar-trading-supply', '/our-business', '/why-choose-us', '/contact-us', '/privacy-policy', '/thank-you', '/nope'];
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
const out = [];
for (const w of widths) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: 800, deviceScaleFactor: 1 });
  await page.setRequestInterception(true);
  page.on('request', (req) => (req.url().startsWith(BASE) ? req.continue() : req.abort()));
  for (const r of routes) {
    await page.goto(BASE + r, { waitUntil: 'domcontentloaded' });
    await new Promise((res) => setTimeout(res, 700));
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    out.push({ w, r, overflow: m.sw > m.iw, sw: m.sw, iw: m.iw });
  }
  await page.close();
}
// Short-height screens and zoom checks on the drawer and modal (phone widths)
const extra = [];
for (const [w, h] of [[375, 560], [320, 480], [390, 640]]) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on('request', (req) => (req.url().startsWith(BASE) ? req.continue() : req.abort()));
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await new Promise((res) => setTimeout(res, 700));
  await page.click('button[aria-label="Open navigation menu"]');
  await new Promise((res) => setTimeout(res, 500));
  const d = await page.evaluate(() => { const a = document.querySelector('aside#mobile-navigation-drawer'); const last = a.querySelector('a[href="tel:+919050150350"]'); const links = [...a.querySelectorAll('a')]; return { scrollable: a.scrollHeight > a.clientHeight, lastWhatsAppBottom: Math.round(links[links.length-1].getBoundingClientRect().bottom), vh: innerHeight, itemsReachableBySCroll: a.scrollHeight }; });
  extra.push({ screen: `${w}x${h}`, drawer: d });
  await page.close();
}
// Browser zoom equivalents via CSS zoom on a 1280 viewport is not reliable; zoom is simulated by narrowing the CSS viewport (125%=1024, 150%=853, 200%=640)
for (const [label, w] of [['zoom125 (1280->1024)', 1024], ['zoom150 (1280->853)', 853], ['zoom200 (1280->640)', 640]]) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: 800, deviceScaleFactor: 1 });
  await page.setRequestInterception(true);
  page.on('request', (req) => (req.url().startsWith(BASE) ? req.continue() : req.abort()));
  for (const r of ['/', '/contact-us']) {
    await page.goto(BASE + r, { waitUntil: 'domcontentloaded' });
    await new Promise((res) => setTimeout(res, 700));
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    out.push({ w, r, label, overflow: m.sw > m.iw, sw: m.sw, iw: m.iw });
  }
  await page.close();
}
await browser.close();
const bad = out.filter((o) => o.overflow);
console.log('page checks:', out.length, 'horizontal overflow:', bad.length);
for (const b of bad) console.log('  OVERFLOW', b);
console.log('drawer on short screens:', JSON.stringify(extra, null, 1));
