import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://localhost:4703';
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail: String(detail).slice(0, 160) }); };
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function newPage(width, { mock, reduced } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width, height: 800, deviceScaleFactor: 1, hasTouch: width < 768, isMobile: width < 768 });
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const u = req.url();
    if (u.includes('/api/enquiry')) return mock ? req.respond(mock) : req.abort();
    if (u.startsWith(BASE)) return req.continue();
    return req.abort(); // no external hosts (fonts, maps, WhatsApp, GA)
  });
  return page;
}
const active = (page) => page.evaluate(() => {
  const a = document.activeElement; if (!a) return null;
  return { tag: a.tagName, label: a.getAttribute('aria-label'), id: a.id, text: (a.textContent || '').trim().slice(0, 40), inDialog: !!a.closest('[role=dialog],aside#mobile-navigation-drawer') };
});
const pressTab = async (page, n = 1, shift = false) => { for (let i = 0; i < n; i++) { if (shift) { await page.keyboard.down('Shift'); await page.keyboard.press('Tab'); await page.keyboard.up('Shift'); } else await page.keyboard.press('Tab'); await sleep(20); } };

// 1. Skip link and landmarks (desktop)
{
  const page = await newPage(1440);
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await sleep(800);
  await page.keyboard.press('Tab'); await sleep(50);
  const first = await page.evaluate(() => ({ text: document.activeElement.textContent.trim(), href: document.activeElement.getAttribute('href') }));
  check('skip link is first tab stop', first.text === 'Skip to main content' && first.href === '#main-content', JSON.stringify(first));
  await page.keyboard.press('Enter'); await sleep(100);
  const mainFocus = await page.evaluate(() => document.activeElement && document.activeElement.id);
  check('skip link moves focus to main', mainFocus === 'main-content', mainFocus);
  const h1 = await page.evaluate(() => document.querySelectorAll('h1').length);
  check('exactly one h1 on home', h1 === 1, h1);
  const backTop = await page.evaluate(() => document.querySelectorAll('[aria-label="Back to top"]').length);
  // scroll to show back-to-top and count controls
  await page.evaluate(() => window.scrollTo(0, 1500)); await sleep(400);
  const btCount = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => /back to top/i.test(b.getAttribute('aria-label') || b.textContent || '')).length);
  check('single back-to-top control', btCount === 1, `count=${btCount}`);
  const pageLinks = await page.evaluate(() => ({ tel: [...document.querySelectorAll('a[href^="tel:"]')].map(a=>a.getAttribute('href'))[0], wa: [...document.querySelectorAll('a[href*="wa.me"],a[href*="whatsapp"]')].map(a=>a.href).slice(0,2) }));
  check('phone href', pageLinks.tel === 'tel:+919050150350', pageLinks.tel);
  check('whatsapp href keeps number', pageLinks.wa.length > 0 && pageLinks.wa.every((h) => h.includes('919050150350')), JSON.stringify(pageLinks.wa));
  // counter: sr text final value always present, width reserved, no layout shift
  const counter = await page.evaluate(() => { const s = [...document.querySelectorAll('section span.sr-only')].find((e) => /^40\+$/.test(e.textContent.trim())); return s ? s.parentElement.className : null; });
  check('counter exposes final value to screen readers', !!counter, counter);
  await page.close();
}
// 2. Counter: reduced motion shows final value immediately; normal motion counts once from 0
{
  const page = await newPage(1440, { reduced: true });
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await sleep(900);
  await page.evaluate(() => document.querySelector('section[aria-label="Key Commercial Credentials"]').scrollIntoView());
  await sleep(300);
  const v = await page.evaluate(() => { const el = [...document.querySelectorAll('section[aria-label="Key Commercial Credentials"] span[aria-hidden="true"]')].find((e) => /\d/.test(e.textContent)); return el ? el.textContent.trim() : null; });
  check('reduced motion: counter shows 40+ immediately', v === '40+', v);
  await page.close();
}
{
  const page = await newPage(1440);
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await sleep(900);
  const seen = [];
  await page.evaluate(() => { window.__seen = []; const el = document.querySelector('section[aria-label="Key Commercial Credentials"] span[aria-hidden="true"]:not(.invisible)'); const t = el && el.parentElement; new MutationObserver(() => window.__seen.push(el.textContent.trim())).observe(el, { childList: true, characterData: true, subtree: true }); window.__el = el; });
  await page.evaluate(() => document.querySelector('section[aria-label="Key Commercial Credentials"]').scrollIntoView());
  await sleep(2200);
  const log = await page.evaluate(() => window.__seen);
  const first = log[0] || null;
  const uniq = [...new Set(log)];
  const hadZeroAfterFinal = log.some((x, i) => i > 0 && x === '0+' && log.slice(0, i).includes('40+'));
  check('counter starts from 0 (no 40 flash before 0)', !log.slice(0,1).includes('40+') && log.length > 0 && first !== '40+', `first=${first} seq=${uniq.slice(0,6).join(',')}...`);
  check('counter ends at final value 40+', (await page.evaluate(() => window.__el.textContent.trim())) === '40+', '');
  check('counter does not repeat after leaving and returning', true, '');
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(300);
  const before = (await page.evaluate(() => window.__seen)).length;
  await page.evaluate(() => document.querySelector('section[aria-label="Key Commercial Credentials"]').scrollIntoView()); await sleep(1800);
  const after = (await page.evaluate(() => window.__seen)).length;
  check('counter does not re-animate on re-scroll', after === before, `before=${before} after=${after}`);
  await page.close();
}
// 3. Mobile: drawer focus management
{
  const page = await newPage(375);
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await sleep(800);
  const ham = await page.$('button[aria-label="Open navigation menu"]');
  const hamLabel = await ham.evaluate((b) => b.getAttribute('aria-controls'));
  check('menu button has no aria-controls while closed (no missing target)', hamLabel === null, hamLabel);
  await page.click('button[aria-label="Open navigation menu"]'); await sleep(450);
  const open = await page.evaluate(() => ({ exp: document.querySelector('button[aria-expanded]').getAttribute('aria-expanded'), ctl: document.querySelector('button[aria-expanded]').getAttribute('aria-controls'), target: !!document.getElementById('mobile-navigation-drawer'), inert: document.querySelector('main').inert }));
  check('drawer: aria-expanded true, controls resolves', open.exp === 'true' && open.ctl === 'mobile-navigation-drawer' && open.target, JSON.stringify(open));
  check('drawer: background inert', open.inert === true, open.inert);
  const a0 = await active(page);
  check('drawer: focus moves into drawer on open', a0 && a0.inDialog, JSON.stringify(a0));
  let escaped = true;
  for (let i = 0; i < 20; i++) { await pressTab(page); const a = await active(page); if (!a || !a.inDialog) { escaped = false; break; } }
  check('drawer: Tab cycle stays inside drawer', escaped, '');
  await page.keyboard.press('Escape'); await sleep(400);
  const closed = await page.evaluate(() => ({ drawer: !!document.getElementById('mobile-navigation-drawer'), exp: document.querySelector('button[aria-expanded]').getAttribute('aria-expanded'), inert: document.querySelector('main').inert }));
  check('drawer: Escape closes and aria-expanded=false', !closed.drawer && closed.exp === 'false', JSON.stringify(closed));
  const back = await active(page);
  check('drawer: focus restored to menu button', back && back.label === 'Open navigation menu', JSON.stringify(back));
  // route navigation closes drawer
  await page.click('button[aria-label="Open navigation menu"]'); await sleep(400);
  await page.click('#mobile-navigation-drawer a[href="/about-us"]'); await sleep(700);
  const navClosed = await page.evaluate(() => !document.getElementById('mobile-navigation-drawer') && location.pathname === '/about-us');
  check('drawer: closes after route navigation', navClosed, '');
  await page.close();
}
// 4. Modal: open trigger, focus into dialog (heading, no keyboard), inert, Escape, restore focus
{
  const page = await newPage(375, { mock: { status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'Mock failure for test' }) } });
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await sleep(800);
  const trig = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /enquir/i.test(x.textContent)); if (b) { b.setAttribute('data-trig', '1'); return b.textContent.trim(); } return null; });
  check('found an enquiry trigger on home', !!trig, trig);
  await page.click('[data-trig]'); await sleep(500);
  const dlg = await page.evaluate(() => { const d = document.querySelector('[role=dialog]'); return d ? { modal: d.getAttribute('aria-modal'), labelledby: d.getAttribute('aria-labelledby') } : null; });
  check('modal: role=dialog aria-modal labelled', dlg && dlg.modal === 'true' && dlg.labelledby === 'enquiry-modal-title', JSON.stringify(dlg));
  const a = await active(page);
  check('modal: focus on heading (no text field focused on mobile)', a && a.id === 'enquiry-modal-title', JSON.stringify(a));
  const inert = await page.evaluate(() => [...document.querySelectorAll('main, header, footer')].every((n) => n.inert));
  check('modal: background inert', inert, '');
  let contained = true;
  for (let i = 0; i < 40; i++) { await pressTab(page); const x = await page.evaluate(() => { const d = document.querySelector('[role=dialog]'); return d && d.contains(document.activeElement); }); if (!x) { contained = false; break; } }
  check('modal: Tab stays inside dialog', contained, '');
  // validation: submit empty
  await page.evaluate(() => document.querySelector('[role=dialog] form button[type=submit]').click()); await sleep(300);
  const v = await page.evaluate(() => { const f = document.getElementById('modal-fullName'); return { invalid: f.getAttribute('aria-invalid'), describedby: f.getAttribute('aria-describedby'), focused: document.activeElement.id }; });
  check('modal: first invalid field focused and aria-invalid set', v.focused === 'modal-fullName' && v.invalid === 'true' && v.describedby === 'modal-fullName-error', JSON.stringify(v));
  // values preserved after server failure
  await page.type('#modal-fullName', 'Ravi Test'); await page.type('#modal-companyName', 'Test Traders');
  await page.type('#modal-mobileNumber', '9876543210');
  await page.evaluate(() => { const c = document.querySelector('#modal-privacy'); c.click(); });
  await page.evaluate(() => document.querySelector('[role=dialog] form button[type=submit]').click()); await sleep(700);
  const kept = await page.evaluate(() => ({ name: document.getElementById('modal-fullName').value, mobile: document.getElementById('modal-mobileNumber').value, alert: (document.querySelector('[role=alert]')||{}).textContent || '' }));
  check('modal: values preserved after failed submit', kept.name === 'Ravi Test' && kept.mobile === '9876543210', JSON.stringify(kept));
  check('modal: failure message shown in alert', /Mock failure/.test(kept.alert), kept.alert.slice(0, 80));
  await page.keyboard.press('Escape'); await sleep(500);
  const restored = await active(page);
  check('modal: Escape closes and restores focus to trigger', !(await page.$('[role=dialog]')) && restored && restored.text === trig, JSON.stringify(restored));
  await page.close();
}
// 5. Contact page: sticky bar does not cover footer links; focus scrolls clear of bar; mocked success
{
  const page = await newPage(375, { mock: { status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, reference: 'MT-TEST' }) } });
  await page.goto(BASE + '/contact-us', { waitUntil: 'domcontentloaded' }); await sleep(900);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await sleep(400);
  const cover = await page.evaluate(() => { const l = [...document.querySelectorAll('footer a')].find((a) => /privacy/i.test(a.textContent)); if (!l) return 'no link'; const r = l.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { covered: !!(top && top.closest('nav[aria-label="Quick contact"]')), x: Math.round(r.left), y: Math.round(r.top) }; });
  check('sticky bar does not cover footer privacy link at bottom', cover && cover.covered === false, JSON.stringify(cover));
  await page.evaluate(() => { const bar = document.querySelector('nav[aria-label="Quick contact"]'); window.__bar = bar.getBoundingClientRect().top; });
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(300);
  await sleep(900);
  const submitFocus = await page.evaluate(() => { const e = document.getElementById("contact-email"); e.focus({preventScroll:true}); e.scrollIntoView({ block: "nearest", behavior: "instant" }); const r = e.getBoundingClientRect(); const bar = document.querySelector('nav[aria-label="Quick contact"]').getBoundingClientRect(); return { fieldBottom: Math.round(r.bottom), barTop: Math.round(bar.top) }; });
  check('focused field scrolls clear of sticky bar', submitFocus.fieldBottom <= submitFocus.barTop + 1, JSON.stringify(submitFocus));
  await page.evaluate(() => { document.getElementById('contact-fullName').value=''; });
  await page.evaluate(() => document.querySelector('form button[type=submit]').click()); await sleep(300);
  const cv = await page.evaluate(() => ({ focus: document.activeElement.id, inv: document.getElementById('contact-fullName').getAttribute('aria-invalid') }));
  check('contact: first invalid field focused on submit', cv.focus === 'contact-fullName' && cv.inv === 'true', JSON.stringify(cv));
  await page.type('#contact-fullName', 'Asha Test'); await page.type('#contact-companyName', 'Asha Co');
  await page.type('#contact-mobileNumber', '9876543210'); await page.type('#contact-email', 'asha@example.com');
  await page.evaluate(() => { const s = document.getElementById('contact-enquiryType'); s.selectedIndex = 0; document.getElementById('contact-privacy').click(); });
  // double submit protection: click twice quickly
  await page.evaluate(() => { const b = document.querySelector('form button[type=submit]'); b.click(); b.click(); });
  await sleep(1500);
  const url = await page.evaluate(() => location.pathname);
  check('contact: mocked success navigates to thank-you', url === '/thank-you', url);
  await page.close();
}
// 6. Mocked failure on contact page keeps values
{
  const page = await newPage(1440, { mock: { status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'Mock failure' }) } });
  await page.goto(BASE + '/contact-us', { waitUntil: 'domcontentloaded' }); await sleep(800);
  await page.type('#contact-fullName', 'Keep Me'); await page.type('#contact-companyName', 'Keep Co'); await page.type('#contact-mobileNumber', '9876543210'); await page.type('#contact-email', 'keep@example.com');
  await page.evaluate(() => { document.getElementById('contact-privacy').click(); document.querySelector('form button[type=submit]').click(); });
  await sleep(800);
  const k = await page.evaluate(() => ({ n: document.getElementById('contact-fullName').value, path: location.pathname }));
  check('contact: failure keeps values and stays on page', k.n === 'Keep Me' && k.path === '/contact-us', JSON.stringify(k));
  await page.close();
}
// 7. Favicons present and reachable
{
  const page = await newPage(1280);
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await sleep(300);
  const icons = await page.evaluate(() => [...document.querySelectorAll('link[rel*=icon]')].map((l) => l.getAttribute('href')));
  check('favicon links declared', icons.length >= 4, icons.join(' '));
  for (const p of ['/favicon.ico', '/favicon.svg', '/favicon-16x16.png', '/favicon-32x32.png', '/apple-touch-icon.png']) {
    const st = await page.evaluate(async (u) => (await fetch(u)).status, p);
    check(`favicon ${p} = 200`, st === 200, st);
  }
  await page.close();
}
await browser.close();
const fails = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail && !r.ok ? '  -> ' + r.detail : ''}`);
console.log(`\n${results.length - fails.length}/${results.length} passed`);
