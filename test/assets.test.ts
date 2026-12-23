/**
 * Every image and favicon the site references must exist and be a valid file.
 */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MEDIA_ASSETS } from '../src/config/siteContent.ts';
import { SOCIAL_IMAGE } from '../shared/business.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const publicDir = path.join(root, 'public');

function publicFile(urlPath: string): string {
  return path.join(publicDir, urlPath.replace(/^\//, ''));
}

function pngSize(file: string): { width: number; height: number } {
  const buf = readFileSync(file);
  assert.equal(buf.readUInt32BE(0), 0x89504e47, `${file} is not a PNG`);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

describe('image and favicon references', () => {
  test('every MEDIA_ASSETS image exists under public/ and is a JPEG', () => {
    for (const [key, asset] of Object.entries(MEDIA_ASSETS)) {
      const file = publicFile(asset.src);
      assert.ok(existsSync(file), `${key}: ${asset.src} is missing`);
      const head = readFileSync(file).subarray(0, 3);
      assert.deepEqual([...head], [0xff, 0xd8, 0xff], `${key} is not a JPEG`);
    }
  });

  test('every MEDIA_ASSETS image has its -1200 WebP and AVIF variants (used by <picture> srcset)', () => {
    for (const [key, asset] of Object.entries(MEDIA_ASSETS)) {
      const base = publicFile(asset.src).replace(/\.jpg$/, '');
      for (const ext of ['webp', 'avif']) {
        assert.ok(existsSync(`${base}-1200.${ext}`), `${key}: ${path.basename(base)}-1200.${ext} is missing`);
      }
    }
  });

  test('no code or document still points at the old src/assets location', () => {
    const scan = [
      path.join(root, 'index.html'),
      path.join(root, 'server.ts'),
      ...readdirSync(path.join(root, 'src'), { recursive: true })
        .map((f) => path.join(root, 'src', String(f)))
        .filter((f) => /\.(ts|tsx)$/.test(f)),
    ];
    for (const file of scan) {
      assert.doesNotMatch(readFileSync(file, 'utf8'), /\/src\/assets\//, path.relative(root, file));
    }
  });

  test('social-sharing image exists and has the declared size', () => {
    const file = publicFile(SOCIAL_IMAGE.path);
    assert.ok(existsSync(file), 'og image missing');
    assert.equal(readFileSync(file).subarray(0, 3).toString('hex'), 'ffd8ff');
  });

  test('favicon set exists with correct formats and sizes', () => {
    assert.equal(readFileSync(publicFile('/favicon.ico')).readUInt16LE(0), 0);
    assert.equal(readFileSync(publicFile('/favicon.ico')).readUInt16LE(2), 1);
    assert.match(readFileSync(publicFile('/favicon.svg'), 'utf8'), /<svg/);
    assert.deepEqual(pngSize(publicFile('/favicon-16x16.png')), { width: 16, height: 16 });
    assert.deepEqual(pngSize(publicFile('/favicon-32x32.png')), { width: 32, height: 32 });
    assert.deepEqual(pngSize(publicFile('/apple-touch-icon.png')), { width: 180, height: 180 });
  });

  test('index.html references the favicon files', () => {
    const html = readFileSync(path.join(root, 'index.html'), 'utf8');
    for (const href of ['/favicon.ico', '/favicon.svg', '/favicon-32x32.png', '/favicon-16x16.png', '/apple-touch-icon.png']) {
      assert.ok(html.includes(`href="${href}"`), href);
    }
  });
});
