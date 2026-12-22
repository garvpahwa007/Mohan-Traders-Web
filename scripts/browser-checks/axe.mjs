import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://localhost:4703';
const routes = (process.env.ROUTES || '/,/about-us,/sugar-trading-supply,/contact-us').split(',');
const widths = (process.env.WIDTHS || '375,1440').split(',').map(Number);
const axeSrc = fs.readFileSync(process.env.AXE || new URL('../../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
const result = {};
for (const w of widths) for (const r of routes) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
  await page.setRequestInterception(true);
  page.on('request', (req) => { const u = req.url(); if (u.startsWith(BASE) || u.startsWith('data:') || u.startsWith('blob:')) req.continue(); else req.abort(); });
  await page.goto(BASE + r, { waitUntil: 'networkidle0', timeout: 60000 }).catch(() => {});
  await new Promise((res) => setTimeout(res, 1500));
  await page.addScriptTag({ content: axeSrc });
  const res = await page.evaluate(async () => {
    const r = await window.axe.run(document, { resultTypes: ['violations'] });
    return r.violations.map((v) => ({
      id: v.id, impact: v.impact, count: v.nodes.length,
      samples: v.nodes.slice(0, 4).map((n) => ({ target: n.target.join(' '), summary: (n.failureSummary || '').split('\n').slice(0, 2).join(' | ').slice(0, 220), text: (n.html || '').slice(0, 120) })),
    }));
  });
  result[`${w} ${r}`] = res;
  await page.close();
}
await browser.close();
console.log(JSON.stringify(result, null, 2));
