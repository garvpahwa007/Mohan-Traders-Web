import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createEnquiryHandler,
  getPublicEnquiryConfig,
  jsonErrorHandler,
} from './server/enquiry.ts';
import {
  buildJsonLdGraph,
  getSeoForPath,
  PAGE_SEO,
  SITEMAP_PATHS,
  normalizeBaseUrl,
  type RouteSeoMeta,
} from './src/config/seo.ts';
import { MEDIA_ASSETS } from './src/config/siteContent.ts';
import { BUSINESS, SOCIAL_IMAGE } from './shared/business.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function escapeHtml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeXml(str: string): string {
  return escapeHtml(str);
}

// Production mode: `npm start` passes --production, or NODE_ENV=production is set.
function isProductionMode(): boolean {
  return (
    process.env.NODE_ENV === 'production' || process.argv.includes('--production')
  );
}

// Express resolves req.ip using the trust proxy setting. Only trust forwarding
// headers when TRUST_PROXY is explicitly configured for the deployment.
// Accepts: unset/false (default, no proxy), a hop count (e.g. 1), or an
// Express trust value such as "loopback" or a comma-separated IP/CIDR list.
// "true" is rejected because it would let any client spoof its IP.
function getTrustProxySetting(): boolean | number | string {
  const raw = process.env.TRUST_PROXY?.trim() ?? '';
  if (raw === '' || raw.toLowerCase() === 'false' || raw === '0') return false;
  if (raw.toLowerCase() === 'true') {
    throw new Error(
      'TRUST_PROXY=true is not allowed because it lets any client spoof its IP address. Use a hop count such as TRUST_PROXY=1.'
    );
  }
  if (/^\d+$/.test(raw)) return Number(raw);
  return raw;
}

// Public origin used for canonical URLs, sitemap, robots.txt and /api/config.
// Never derived from request headers, so a spoofed Host cannot change SEO output.
function getPublicBaseUrl(): string {
  const configured = normalizeBaseUrl(process.env.SITE_URL);
  if (configured) return configured;
  return `http://localhost:${Number(process.env.PORT || 3000)}`;
}

// Validates SITE_URL strictly in production. Returns an error message or null.
function validateSiteUrlForProduction(raw: string | undefined): string | null {
  const value = raw?.trim() ?? '';
  if (!value) {
    return 'SITE_URL is required in production (for example https://www.example.com).';
  }
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return `SITE_URL is not a valid URL: "${value}".`;
  }
  if (parsed.protocol !== 'https:') {
    return 'SITE_URL must start with https:// in production.';
  }
  if (parsed.pathname !== '/' || parsed.search || parsed.hash) {
    return 'SITE_URL must be the bare site origin with no path, query, or hash (for example https://www.example.com).';
  }
  if (parsed.username || parsed.password) {
    return 'SITE_URL must not contain credentials.';
  }
  if (['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname)) {
    return 'SITE_URL must be the public domain in production, not localhost.';
  }
  return null;
}

// Startup validation. Fatal problems exit; missing optional services only warn.
function validateStartupEnvironment(distPath: string): void {
  if (!isProductionMode()) {
    if (!process.env.SITE_URL?.trim()) {
      console.warn(
        '[Startup] SITE_URL is not set. Using http://localhost for canonical URLs and the sitemap (development only).'
      );
    }
    return;
  }

  const fatal: string[] = [];

  const siteUrlError = validateSiteUrlForProduction(process.env.SITE_URL);
  if (siteUrlError) fatal.push(siteUrlError);

  if (!fs.existsSync(path.join(distPath, 'index.html'))) {
    fatal.push(
      'Production build output not found at dist/index.html. Run "npm run build" before "npm start".'
    );
  }

  if (fatal.length > 0) {
    // Thrown rather than exiting so the same code works in a serverless import.
    // The entry point below logs the message and exits with code 1.
    throw new Error(fatal.map((message) => `[Startup] ${message}`).join('\n'));
  }

  // Enquiry email and Turnstile diagnostics are logged by createEnquiryHandler at startup.
}

function getGa4MeasurementId(): string | null {
  const raw = process.env.GA4_MEASUREMENT_ID?.trim() || '';
  return /^G-[A-Z0-9]{4,16}$/i.test(raw) ? raw.toUpperCase() : null;
}

function getGscVerificationToken(): string | null {
  const raw = process.env.GSC_VERIFICATION_TOKEN?.trim() || '';
  return raw.length > 0 ? raw : null;
}

function buildSeoHeadHtml(baseUrl: string, seo: RouteSeoMeta): string {
  const canonicalPath = seo.path === '/' ? '/' : seo.path;
  const canonicalUrl = `${baseUrl}${canonicalPath}`;
  const ogImageUrl = `${baseUrl}${SOCIAL_IMAGE.path}`;
  const gscToken = getGscVerificationToken();
  const jsonLd = JSON.stringify(buildJsonLdGraph(baseUrl, seo)).replaceAll(
    '<',
    '\\u003c'
  );

  const tags: string[] = [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="robots" content="${escapeHtml(seo.robots)}" />`,
  ];

  if (seo.robots.startsWith('index')) {
    tags.push(`<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`);
  }

  if (gscToken) {
    tags.push(
      `<meta name="google-site-verification" content="${escapeHtml(gscToken)}" />`
    );
  }

  tags.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapeHtml(BUSINESS.name)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImageUrl)}" />`,
    `<meta property="og:image:secure_url" content="${escapeHtml(ogImageUrl)}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="${SOCIAL_IMAGE.width}" />`,
    `<meta property="og:image:height" content="${SOCIAL_IMAGE.height}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(SOCIAL_IMAGE.alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(SOCIAL_IMAGE.alt)}" />`
  );

  if (seo.path === '/') {
    tags.push(
      // Preload the hero image the page actually paints (AVIF, same URL the <picture> picks).
      `<link rel="preload" as="image" type="image/avif" href="${MEDIA_ASSETS.heroPoster.src.replace(/\.jpe?g$/i, '.avif')}" fetchpriority="high" />`
    );
  }

  tags.push(`<script type="application/ld+json">${jsonLd}</script>`);
  return tags.join('\n    ');
}

function buildPrerenderMarkup(seo: RouteSeoMeta): string {
  const navLinks = Object.values(PAGE_SEO)
    .filter((p) => p.inSitemap && p.path !== '/privacy-policy')
    .map(
      (p) =>
        `<a href="${escapeHtml(p.path)}">${escapeHtml(p.label)}</a>`
    )
    .join(' · ');

  const paragraphs = seo.prerenderParagraphs
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('');

  const sectionLinks = seo.prerenderLinks?.length
    ? `<ul>${seo.prerenderLinks
        .map(
          (l) => `<li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a></li>`
        )
        .join('')}</ul>`
    : '';

  return `<main data-seo-prerender="true">
    <header><nav aria-label="Primary">${navLinks}</nav></header>
    <article>
      <h1>${escapeHtml(seo.prerenderHeading)}</h1>
      <p>${escapeHtml(seo.prerenderSubheading)}</p>
      ${paragraphs}
      ${sectionLinks}
    </article>
    <footer>
      <p>${escapeHtml(BUSINESS.name)} — ${escapeHtml(BUSINESS.address.full)}</p>
      <p><a href="${escapeHtml(BUSINESS.contact.primaryPhoneHref)}">${escapeHtml(BUSINESS.contact.primaryPhoneDisplay)}</a> · <a href="${escapeHtml(BUSINESS.contact.altPhoneHref)}">${escapeHtml(BUSINESS.contact.altPhoneDisplay)}</a> · <a href="${escapeHtml(BUSINESS.contact.emailHref)}">${escapeHtml(BUSINESS.contact.email)}</a></p>
    </footer>
  </main>`;
}

function injectRouteSeo(
  template: string,
  baseUrl: string,
  pathname: string
): { html: string; statusCode: number } {
  const seo = getSeoForPath(pathname);
  const isNotFound = seo.path === '/404';
  const headHtml = buildSeoHeadHtml(baseUrl, seo);
  const prerenderHtml = buildPrerenderMarkup(seo);

  let html = template;
  if (
    html.includes('<!--SEO_HEAD_START-->') &&
    html.includes('<!--SEO_HEAD_END-->')
  ) {
    html = html.replace(
      /<!--SEO_HEAD_START-->[\s\S]*?<!--SEO_HEAD_END-->/,
      `<!--SEO_HEAD_START-->\n    ${headHtml}\n    <!--SEO_HEAD_END-->`
    );
  }
  if (html.includes('<!--SEO_PRERENDER-->')) {
    html = html.replace('<!--SEO_PRERENDER-->', prerenderHtml);
  }

  return { html, statusCode: isNotFound ? 404 : 200 };
}

export interface CreateAppOptions {
  /** Folder that holds dist/, public/ and index.html. Defaults to this file's folder. */
  root?: string;
}

/**
 * Builds the Express application used by `npm run dev`, `npm start` and the
 * Vercel serverless entry (api/index.ts). It does not listen on a port.
 */
export async function createApp(options: CreateAppOptions = {}) {
  const app = express();
  const isProd = isProductionMode();
  const root = options.root ?? __dirname;
  const publicDir = path.resolve(root, 'public');
  const distPath = path.resolve(root, 'dist');

  validateStartupEnvironment(distPath);

  app.set('trust proxy', getTrustProxySetting());
  app.use(express.json({ limit: '64kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Dynamic robots.txt using the configured SITE_URL
  app.get('/robots.txt', (_req: Request, res: Response) => {
    const baseUrl = getPublicBaseUrl();
    const body = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /api/',
      'Disallow: /thank-you',
      '',
      `Sitemap: ${baseUrl}/sitemap.xml`,
      '',
    ].join('\n');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(200).send(body);
  });

  // Dynamic XML sitemap listing all crawlable public routes
  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    const baseUrl = getPublicBaseUrl();
    const lastmod = new Date().toISOString().split('T')[0];

    const entries = SITEMAP_PATHS.map((routePath) => {
      const seo = PAGE_SEO[routePath];
      const loc = `${baseUrl}${routePath === '/' ? '/' : routePath}`;
      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        `    <changefreq>${seo.changefreq}</changefreq>`,
        `    <priority>${seo.priority}</priority>`,
        '  </url>',
      ].join('\n');
    }).join('\n');

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      entries,
      '</urlset>',
      '',
    ].join('\n');

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(200).send(xml);
  });

  // Public non-secret runtime configuration for client spam protection, SEO origin & GA4
  app.get('/api/config', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      ...getPublicEnquiryConfig(process.env, isProd),
      siteUrl: getPublicBaseUrl(),
      ga4MeasurementId: getGa4MeasurementId(),
    });
  });

  app.post(
    '/api/enquiry',
    createEnquiryHandler({ env: process.env, isProduction: isProd })
  );

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  // JSON responses for malformed or oversized request bodies
  app.use(jsonErrorHandler);

  if (fs.existsSync(publicDir)) {
    app.use(
      express.static(publicDir, {
        index: false,
        maxAge: '1d',
      })
    );
  }

  if (!isProd) {
    // Variable specifier keeps the dev-only dependency out of serverless bundles.
    const viteModuleName = 'vite';
    const { createServer: createViteServer } = (await import(
      /* @vite-ignore */ viteModuleName
    )) as typeof import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get('*', async (req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/') || req.path.includes('.')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(root, 'index.html');
        const rawTemplate = fs.readFileSync(indexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const { html, statusCode } = injectRouteSeo(
          transformed,
          getPublicBaseUrl(),
          req.path
        );
        res.status(statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' }).send(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const indexPath = path.join(distPath, 'index.html');
    const cachedTemplate =
      fs.existsSync(indexPath) && indexPath.startsWith(distPath + path.sep)
        ? fs.readFileSync(indexPath, 'utf-8')
        : null;

    if (fs.existsSync(distPath)) {
      app.use(
        express.static(distPath, {
          index: false,
          setHeaders: (res, filePath) => {
            if (
              filePath.includes(`${path.sep}assets${path.sep}`) ||
              filePath.endsWith('.jpg') ||
              filePath.endsWith('.webp') ||
              filePath.endsWith('.png')
            ) {
              res.setHeader(
                'Cache-Control',
                'public, max-age=31536000, immutable'
              );
            }
          },
        })
      );

      app.get('*', (req: Request, res: Response) => {
        // A missing file (for example the hero video before it is uploaded) must
        // get a 404, not the HTML shell, or media elements receive HTML instead.
        if (path.posix.extname(req.path) !== '') {
          res.status(404).type('text/plain').send('Not found');
          return;
        }
        if (!cachedTemplate) {
          res.status(404).end();
          return;
        }
        const { html, statusCode } = injectRouteSeo(
          cachedTemplate,
          getPublicBaseUrl(),
          req.path
        );
        res
          .status(statusCode)
          .set({ 'Content-Type': 'text/html; charset=utf-8' })
          .send(html);
      });
    }
  }

  return app;
}

async function startServer() {
  if (process.argv.includes('--production')) {
    process.env.NODE_ENV = 'production';
  }
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error(`[Startup] PORT must be a number between 1 and 65535 (got "${process.env.PORT}").`);
    process.exit(1);
  }

  const app = await createApp();
  const isProd = isProductionMode();
  app.listen(port, '0.0.0.0', () => {
    console.log(
      `Mohan Traders server listening on port ${port} (${isProd ? 'production' : 'development'} mode)`
    );
  });
}

// Listen only when this file is run directly (npm run dev, npm start).
// Serverless hosting imports createApp() from api/index.ts and never listens.
const isEntryPoint =
  process.argv[1] !== undefined && path.resolve(process.argv[1]) === __filename;

if (isEntryPoint) {
  startServer().catch((err: unknown) => {
    console.error('Failed to start server:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
