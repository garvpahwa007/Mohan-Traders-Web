/**
 * Vercel serverless entry point.
 *
 * vercel.json sends /api/*, /robots.txt and /sitemap.xml to this function.
 * Every other path is either a static file in dist/ (served by Vercel's CDN)
 * or the SPA shell at /index.html.
 *
 * SITE_URL is required in production. If it is not set in the Vercel
 * dashboard, this falls back to the deployment's own https URL (VERCEL_URL).
 * Canonical URLs then point at that deployment host, so set SITE_URL on the
 * production domain. A failed startup returns a JSON 500 instead of an
 * opaque FUNCTION_INVOCATION_FAILED.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Request, Response } from 'express';
import { createApp } from '../server.ts';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function resolveSiteUrl(): void {
  if (process.env.SITE_URL?.trim()) return;
  const vercelHost = process.env.VERCEL_URL?.trim();
  if (vercelHost) {
    process.env.SITE_URL = `https://${vercelHost}`;
    console.warn(`[Vercel] SITE_URL is not set. Falling back to ${process.env.SITE_URL}.`);
  }
}

// Built lazily on the first request and reused by warm instances. A failed
// build is not cached, so a later request can retry after a config fix.
let appPromise: ReturnType<typeof createApp> | null = null;

function getApp(): ReturnType<typeof createApp> {
  if (!appPromise) {
    resolveSiteUrl();
    appPromise = createApp({ root: projectRoot }).catch((error: unknown) => {
      appPromise = null;
      throw error;
    });
  }
  return appPromise;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const app = await getApp();
    app(req, res);
  } catch (error) {
    console.error(
      '[Vercel] App failed to start:',
      error instanceof Error ? error.message : error
    );
    if (!res.headersSent) {
      // Plain Node response API: works whether or not Express has set up the response.
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(
        JSON.stringify({
          error: 'Server configuration error. Check the Vercel environment variables (SITE_URL).',
        })
      );
    }
  }
}
