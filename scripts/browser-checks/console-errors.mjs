import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://localhost:3100';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const errors = [];
for (const route of ['/', '/about-us', '/contact-us', '/sugar-trading-supply']) {
  const p = await browser.newPage();
  p.on('pageerror', (e) => errors.push(`${route} pageerror: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`${route} console: ${m.text()}`); });
  await p.goto(BASE + route, { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 1500));
  if (route === '/') {
    await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /bulk quote/i.test(x.textContent)); b && b.click(); });
    await new Promise((r) => setTimeout(r, 1200));
    const open = await p.evaluate(() => !!document.querySelector('[role=dialog]'));
    console.log('modal opened:', open);
  }
  await p.close();
}
console.log(errors.length ? errors.join('\n') : 'no console errors');
await browser.close();
