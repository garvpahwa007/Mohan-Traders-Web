/**
 * Public configuration must never contain server secrets, and the browser
 * must never import server code.
 */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function filesUnder(dir: string, exts: string[]): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return filesUnder(full, exts);
    return exts.some((e) => name.endsWith(e)) ? [full] : [];
  });
}

const PUBLIC_SOURCES = [
  ...filesUnder(path.join(root, 'shared'), ['.ts']),
  ...filesUnder(path.join(root, 'src'), ['.ts', '.tsx']),
  path.join(root, 'index.html'),
];

const SECRET_PATTERNS = [
  /RESEND_API_KEY/,
  /SMTP_PASS/,
  /TURNSTILE_SECRET/,
  /ENQUIRY_EMAIL_TO_OVERRIDE|ENQUIRY_RECIPIENT/,
  /\bre_[A-Za-z0-9]{16,}/,
  /\bsk_(live|test)_[A-Za-z0-9]{8,}/,
];

describe('public configuration is safe for the browser', () => {
  test('browser and shared code contain no server secret names or key-shaped values', () => {
    for (const file of PUBLIC_SOURCES) {
      const text = readFileSync(file, 'utf8');
      for (const pattern of SECRET_PATTERNS) {
        assert.doesNotMatch(text, pattern, `${path.relative(root, file)} matches ${pattern}`);
      }
    }
  });

  test('no VITE_ environment variable carries a secret-style name', () => {
    for (const file of PUBLIC_SOURCES) {
      const text = readFileSync(file, 'utf8');
      const names = [...text.matchAll(/import\.meta\.env\.(VITE_[A-Z0-9_]+)/g)].map((m) => m[1]);
      for (const name of names) {
        assert.doesNotMatch(name, /SECRET|PASS|TOKEN|PRIVATE/, name);
      }
    }
  });

  test('browser code does not import server modules', () => {
    for (const file of filesUnder(path.join(root, 'src'), ['.ts', '.tsx'])) {
      const text = readFileSync(file, 'utf8');
      assert.doesNotMatch(text, /from ['"](\.\.\/)+server(\.ts)?['"]|from ['"]\.\/server/, path.relative(root, file));
      assert.doesNotMatch(text, /from ['"](\.\.\/)+server\//, path.relative(root, file));
    }
  });

  test('server-only files are git-ignored so credentials are not committed', () => {
    const gitignore = readFileSync(path.join(root, '.gitignore'), 'utf8');
    assert.match(gitignore, /^\.env\*$/m);
    assert.match(gitignore, /^!\.env\.example$/m);
  });
});
