import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://localhost:3100';
const GA_BASE = process.env.GA_BASE || 'http://localhost:3102';
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok: !!ok, detail: String(detail).slice(0, 160) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
const gtagRequests = { n: 0 };
async function page(width, { origin = BASE, mobile = width < 768 } = {}) {
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width, height: 800, deviceScaleFactor: 1, hasTouch: mobile, isMobile: mobile });
  await p.setRequestInterception(true);
  p.on('request', (req) => {
    const u = req.url();
    if (u.includes('googletagmanager')) { gtagRequests.n++; return req.abort(); }
    if (u.startsWith(origin)) return req.continue();
    return req.abort();
  });
  p.origin = origin;
  return p;
}
const activeInside = (p, sel) => p.evaluate((s) => { const a = document.activeElement; return !!(a && a.closest(s)); }, sel);
const clickByText = (p, text) => p.evaluate((t) => {
  const el = [...document.querySelectorAll('button,a')].find((b) => (b.textContent || '').trim().includes(t));
  if (!el) return false; el.click(); return true;
}, text);
const shiftTab = async (p) => { await p.keyboard.down('Shift'); await p.keyboard.press('Tab'); await p.keyboard.up('Shift'); await sleep(60); };

// A. Desktop WhatsApp tooltip wording and privacy policy wording
{
  const p = await page(1440);
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await sleep(800);
  const body = await p.evaluate(() => document.body.innerText);
  check('tooltip: "WhatsApp Trade Desk" removed', !body.includes('WhatsApp Trade Desk') && !(await p.evaluate(() => document.documentElement.outerHTML)).includes('Trade Desk'));
  check('tooltip: desktop WhatsApp label reads "WhatsApp Us"', body.includes('WhatsApp Us'));
  await p.goto(BASE + '/privacy-policy', { waitUntil: 'domcontentloaded' }); await sleep(600);
  const priv = await p.evaluate(() => document.body.innerText);
  check('privacy: no reference to non-existent "Continue on WhatsApp"', !priv.includes('Continue on WhatsApp'));
  check('privacy: describes the "WhatsApp Us" button', priv.includes('“WhatsApp Us” redirects you to WhatsApp'));
  await p.close();
}

// B. Modal Shift+Tab containment (desktop)
{
  const p = await page(1440);
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await sleep(800);
  const opened = await clickByText(p, 'Enquire for Bulk Rates'); await sleep(600);
  const dialogOpen = await p.evaluate(() => !!document.querySelector('[role=dialog]'));
  check('modal: opens from "Enquire for Bulk Rates"', opened && dialogOpen);
  let allInside = true; const seq = [];
  for (let i = 0; i < 6; i++) { await shiftTab(p); const inside = await p.evaluate(() => { const a = document.activeElement; return !!(a && a.closest('[role=dialog]')); }); seq.push(inside); if (!inside) allInside = false; }
  check('modal: Shift+Tab stays inside the dialog (6 presses)', allInside, JSON.stringify(seq));
  await p.keyboard.press('Escape'); await sleep(400);
  await p.close();
}

// C. Drawer Shift+Tab containment (mobile)
{
  const p = await page(375);
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await sleep(800);
  await p.click('[aria-label="Open navigation menu"]'); await sleep(500);
  let allInside = true; const seq = [];
  for (let i = 0; i < 6; i++) { await shiftTab(p); const inside = await p.evaluate(() => { const a = document.activeElement; return !!(a && a.closest('#mobile-navigation-drawer, [role=dialog], [aria-label="Mobile Navigation"]')); }); seq.push(inside); if (!inside) allInside = false; }
  check('drawer: Shift+Tab stays inside the menu (6 presses)', allInside, JSON.stringify(seq));
  await p.keyboard.press('Escape'); await sleep(300);
  await p.close();
}

// D. FAQ accordion keyboard
{
  const p = await page(1440);
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await sleep(800);
  const btn = await p.evaluate(() => { const b = document.querySelector('button[aria-controls][aria-expanded]'); if (!b) return null; b.scrollIntoView({ block: 'center' }); b.focus(); return b.id; });
  await sleep(300);
  const before = await p.evaluate(() => document.activeElement.getAttribute('aria-expanded'));
  await p.keyboard.press('Enter'); await sleep(400);
  const afterEnter = await p.evaluate(() => [document.activeElement.id, document.activeElement.getAttribute('aria-expanded')]);
  check('FAQ: Enter toggles state', before !== afterEnter[1] && afterEnter[0] === btn, JSON.stringify({ before, afterEnter }));
  await p.keyboard.press('Space'); await sleep(400);
  const afterSpace = await p.evaluate(() => document.activeElement.getAttribute('aria-expanded'));
  check('FAQ: Space toggles state back', afterSpace !== afterEnter[1] && afterSpace === before, JSON.stringify({ afterSpace }));
  await p.keyboard.press('Tab'); await sleep(100);
  const next = await p.evaluate(() => document.activeElement.tagName + ':' + (document.activeElement.getAttribute('aria-controls') || ''));
  check('FAQ: Tab moves on to the next focusable element', next !== btn + ':', next);
  await p.close();
}

// E. Consent banner vs sticky mobile bar (no overlap), per width and page
for (const w of [320, 375, 390, 430]) for (const route of ['/', '/contact-us']) {
  const p = await page(w, { origin: GA_BASE });
  await p.goto(GA_BASE + route, { waitUntil: 'domcontentloaded' }); await sleep(1200);
  const r = await p.evaluate(() => {
    const banner = document.querySelector('[aria-label="Analytics consent"]');
    const bar = document.querySelector('nav[aria-label="Quick contact"]');
    if (!banner || !bar) return { banner: !!banner, bar: !!bar };
    const b = banner.getBoundingClientRect(); const k = bar.getBoundingClientRect();
    return { bannerBottom: Math.round(b.bottom), barTop: Math.round(k.top), bannerTop: Math.round(b.top), vh: innerHeight, barH: Math.round(k.height) };
  });
  const ok = r.banner !== false && r.bar !== false && r.bannerBottom <= r.barTop + 0.5 && r.bannerTop >= 0 && r.bannerBottom <= r.vh;
  check(`consent banner clears sticky bar at ${w}px ${route}`, ok, JSON.stringify(r));
  await p.close();
}

// F. Consent-gated analytics using a local test GA ID (requests to Google are aborted, never sent)
{
  const p = await page(1440, { origin: GA_BASE });
  gtagRequests.n = 0;
  await p.goto(GA_BASE + '/', { waitUntil: 'domcontentloaded' }); await sleep(1200);
  check('analytics: no Google request before consent', gtagRequests.n === 0, gtagRequests.n);
  await clickByText(p, 'Decline'); await sleep(800);
  check('analytics: no Google request after Decline', gtagRequests.n === 0, gtagRequests.n);
  await p.close();
}
{
  const p = await page(1440, { origin: GA_BASE });
  gtagRequests.n = 0;
  await p.goto(GA_BASE + '/', { waitUntil: 'domcontentloaded' }); await sleep(1200);
  await clickByText(p, 'Accept Analytics'); await sleep(1200);
  check('analytics: Accept loads gtag (attempt intercepted and aborted)', gtagRequests.n >= 1, gtagRequests.n);
  await p.close();
}

await browser.close();
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? '  [' + r.detail + ']' : ''}`);
console.log(`\n${results.filter((r) => r.ok).length}/${results.length} passed`);
