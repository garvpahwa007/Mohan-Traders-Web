/**
 * The Express app used by `npm start` and by the Vercel function (api/index.ts).
 * These tests build it with createApp() in production mode and call it over HTTP.
 * No port is opened by the app itself; the test creates its own server.
 */
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'mt-app-'));
let server: http.Server;
let base = '';

before(async () => {
  process.env.NODE_ENV = 'production';
  process.env.SITE_URL = 'https://www.example.com';
  delete process.env.RESEND_API_KEY;
  delete process.env.TURNSTILE_SECRET_KEY;
  delete process.env.TURNSTILE_SITE_KEY;

  // A minimal built shell with the SEO markers the server fills in.
  fs.mkdirSync(path.join(tmpRoot, 'dist'), { recursive: true });
  fs.writeFileSync(
    path.join(tmpRoot, 'dist', 'index.html'),
    '<!doctype html><html lang="en"><head><meta charset="UTF-8" />' +
      '<!--SEO_HEAD_START--><!--SEO_HEAD_END--></head>' +
      '<body><!--SEO_PRERENDER--><div id="root"></div></body></html>'
  );

  const { createApp } = await import('../server.ts');
  const app = await createApp({ root: tmpRoot });
  server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('no address');
  base = `http://127.0.0.1:${address.port}`;
});

after(() => {
  server?.close();
  fs.rmSync(tmpRoot, { recursive: true, force: true });
});

describe('Express app in production mode (npm start and Vercel function)', () => {
  test('/api/config returns JSON with the trusted SITE_URL and no secrets', async () => {
    const res = await fetch(`${base}/api/config`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') ?? '', /application\/json/);
    const body = (await res.json()) as Record<string, unknown>;
    assert.equal(body.siteUrl, 'https://www.example.com');
    assert.equal(body.emailConfigured, false);
    const text = JSON.stringify(body);
    assert.doesNotMatch(text, /secret|RESEND|SMTP|re_/i);
  });

  test('POST /api/enquiry returns a JSON response (honeypot filled, so nothing is sent)', async () => {
    const res = await fetch(`${base}/api/enquiry`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ websiteUrl: 'https://spam.example' }),
    });
    assert.ok(res.status >= 400, `expected a refusal, got ${res.status}`);
    assert.match(res.headers.get('content-type') ?? '', /application\/json/);
    const body = (await res.json()) as { error?: string };
    assert.equal(typeof body.error, 'string');
  });

  test('unknown API routes return JSON 404, not HTML', async () => {
    const res = await fetch(`${base}/api/does-not-exist`);
    assert.equal(res.status, 404);
    assert.match(res.headers.get('content-type') ?? '', /application\/json/);
  });

  test('robots.txt and sitemap.xml are generated from SITE_URL', async () => {
    const robots = await fetch(`${base}/robots.txt`).then((r) => r.text());
    assert.match(robots, /Sitemap: https:\/\/www\.example\.com\/sitemap\.xml/);
    const sitemap = await fetch(`${base}/sitemap.xml`).then((r) => r.text());
    assert.match(sitemap, /<loc>https:\/\/www\.example\.com\/about-us<\/loc>/);
    assert.doesNotMatch(sitemap, /thank-you/);
  });

  test('page routes get their own canonical URL on a direct load', async () => {
    const html = await fetch(`${base}/about-us`).then((r) => r.text());
    assert.match(html, /rel="canonical"[^>]*href="https:\/\/www\.example\.com\/about-us"/);
    assert.doesNotMatch(html, /<!--SEO_HEAD_START-->\s*<!--SEO_HEAD_END-->/);
  });

  test('thank-you is noindex on a direct load', async () => {
    const res = await fetch(`${base}/thank-you`);
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.match(html, /noindex/);
  });

  test('a missing asset returns a real 404, not the HTML shell', async () => {
    const res = await fetch(`${base}/videos/hero-sugar-loop.mp4`);
    assert.equal(res.status, 404);
    assert.doesNotMatch(await res.text(), /<html/i);
  });
});

describe('Vercel configuration', () => {
  const vercel = JSON.parse(fs.readFileSync(path.join(repoRoot, 'vercel.json'), 'utf8')) as {
    outputDirectory: string;
    functions: Record<string, { includeFiles: string }>;
    rewrites: Array<{ source: string; destination: string }>;
  };

  test('static output is dist/ and the function bundles dist/ for reading index.html', () => {
    assert.equal(vercel.outputDirectory, 'dist');
    assert.equal(vercel.functions['api/index.ts']?.includeFiles, 'dist/**');
    assert.ok(fs.existsSync(path.join(repoRoot, 'api', 'index.ts')));
  });

  test('API, robots and sitemap reach the function; SPA routes fall back to index.html', () => {
    const destinationFor = new Map(vercel.rewrites.map((r) => [r.source, r.destination]));
    assert.equal(destinationFor.get('/api/(.*)'), '/api/index');
    assert.equal(destinationFor.get('/robots.txt'), '/api/index');
    assert.equal(destinationFor.get('/sitemap.xml'), '/api/index');
    assert.equal(destinationFor.get('/(.*)'), '/index.html');
  });
});
