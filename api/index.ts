/**
 * Vercel serverless entry point.
 *
 * vercel.json rewrites /api/*, /robots.txt, /sitemap.xml and every page path
 * that is not a static file to this function. The same Express app that runs
 * under `npm start` handles those requests, so /api/config, /api/enquiry, the
 * dynamic sitemap and the per-route SEO HTML behave the same on Vercel.
 *
 * Static files (JS, CSS, images, favicons) are served from dist/ by Vercel's
 * CDN before any rewrite applies.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Request, Response } from 'express';
import { createApp } from '../server.ts';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Built once per function instance and reused for warm requests.
const appPromise = createApp({ root: projectRoot });

export default async function handler(req: Request, res: Response): Promise<void> {
  const app = await appPromise;
  app(req, res);
}
