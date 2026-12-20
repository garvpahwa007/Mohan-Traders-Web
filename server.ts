import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { z } from 'zod';
import {
  checkRateLimit,
  hasDuplicateSubmission,
  recordSubmissionFingerprint,
} from './server/rateLimit.ts';
import {
  buildJsonLdGraph,
  getSeoForPath,
  PAGE_SEO,
  SITEMAP_PATHS,
  VERIFIED_BUSINESS,
  normalizeBaseUrl,
  type RouteSeoMeta,
} from './src/config/seo.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ENQUIRY_TYPES = [
  'Wholesale Sugar Purchase',
  'Bulk Sugar Requirement',
  'Industrial Sugar Supply',
  'Institutional Procurement',
  'Sugar Mill / Supplier Enquiry',
  'Other Business Enquiry',
] as const;

const serverEnquirySchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  companyName: z.string().trim().min(2).max(150),
  mobileNumber: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s()-]{8,18}$/),
  email: z.string().trim().email().max(150).optional().or(z.literal('')),
  enquiryType: z.enum(ENQUIRY_TYPES),
  quantityMt: z.string().trim().max(40).optional().or(z.literal('')),
  deliveryLocation: z.string().trim().max(120).optional().or(z.literal('')),
  message: z.string().trim().max(1500).optional().or(z.literal('')),
  privacyAccepted: z.boolean().refine((val) => val === true),
  websiteUrl: z.string().max(0).optional().or(z.literal('')),
  turnstileToken: z.string().trim().max(4096).optional().or(z.literal('')),
});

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

function sanitizeHeaderValue(value: string): string {
  return value.replaceAll(/[\r\n]+/g, ' ').trim();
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

function getClientIp(req: Request): string {
  return req.ip || 'unknown';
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
    for (const message of fatal) {
      console.error(`[Startup] ${message}`);
    }
    process.exit(1);
  }

  if (!isEmailProviderConfigured()) {
    console.warn(
      '[Startup] No email provider configured (RESEND_API_KEY or SMTP_*). Enquiry submissions will return 503 until one is set.'
    );
  }
  const hasTurnstileSiteKey = Boolean(getTurnstileSiteKey());
  const hasTurnstileSecret = Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
  if (hasTurnstileSiteKey !== hasTurnstileSecret) {
    console.warn(
      '[Startup] Turnstile is only partly configured. Set both TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY to enable spam protection.'
    );
  }
  const usingResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const hasFromEmail = Boolean(process.env.ENQUIRY_FROM_EMAIL?.trim());
  if (usingResend && !hasFromEmail) {
    console.warn(
      '[Startup] ENQUIRY_FROM_EMAIL is not set. Resend delivery will return 503 until a verified sender address is set.'
    );
  }
}

function getTurnstileSiteKey(): string | null {
  const raw =
    process.env.TURNSTILE_SITE_KEY || process.env.VITE_TURNSTILE_SITE_KEY || '';
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function getGa4MeasurementId(): string | null {
  const raw = process.env.GA4_MEASUREMENT_ID?.trim() || '';
  return /^G-[A-Z0-9]{4,16}$/i.test(raw) ? raw.toUpperCase() : null;
}

function getGscVerificationToken(): string | null {
  const raw = process.env.GSC_VERIFICATION_TOKEN?.trim() || '';
  return raw.length > 0 ? raw : null;
}

function isEmailProviderConfigured(): boolean {
  if (process.env.RESEND_API_KEY?.trim()) return true;
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

function buildSeoHeadHtml(baseUrl: string, seo: RouteSeoMeta): string {
  const canonicalPath = seo.path === '/' ? '/' : seo.path;
  const canonicalUrl = `${baseUrl}${canonicalPath}`;
  const ogImageUrl = `${baseUrl}${VERIFIED_BUSINESS.ogImagePath}`;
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
    `<meta property="og:site_name" content="${escapeHtml(VERIFIED_BUSINESS.name)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImageUrl)}" />`,
    `<meta property="og:image:secure_url" content="${escapeHtml(ogImageUrl)}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="${VERIFIED_BUSINESS.ogImageWidth}" />`,
    `<meta property="og:image:height" content="${VERIFIED_BUSINESS.ogImageHeight}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(VERIFIED_BUSINESS.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(VERIFIED_BUSINESS.ogImageAlt)}" />`
  );

  if (seo.path === '/') {
    tags.push(
      `<link rel="preload" as="image" href="${VERIFIED_BUSINESS.heroImagePath}" fetchpriority="high" />`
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
      <p>${escapeHtml(VERIFIED_BUSINESS.name)} — ${escapeHtml(VERIFIED_BUSINESS.streetAddress)}, ${escapeHtml(VERIFIED_BUSINESS.addressLocality)}, ${escapeHtml(VERIFIED_BUSINESS.addressRegion)}, India</p>
      <p><a href="tel:+919050150350">${escapeHtml(VERIFIED_BUSINESS.primaryPhone)}</a> · <a href="tel:+919255408855">${escapeHtml(VERIFIED_BUSINESS.altPhone)}</a> · <a href="mailto:${escapeHtml(VERIFIED_BUSINESS.email)}">${escapeHtml(VERIFIED_BUSINESS.email)}</a></p>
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

async function verifyTurnstileToken(
  token: string,
  remoteIp: string
): Promise<{ ok: boolean; error?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true };
  }

  if (!token) {
    return {
      ok: false,
      error: 'Please complete the security verification check before submitting.',
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
    });
    if (remoteIp && remoteIp !== 'unknown') {
      body.set('remoteip', remoteIp);
    }

    const response = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      return {
        ok: false,
        error: 'Security verification service could not be reached. Please try again.',
      };
    }

    const result = (await response.json()) as { success?: boolean };
    if (!result.success) {
      return {
        ok: false,
        error: 'Security verification failed or expired. Please try again.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Security verification timed out. Please try again.',
    };
  } finally {
    clearTimeout(timeout);
  }
}

function buildSubmissionFingerprint(
  clientIp: string,
  data: z.infer<typeof serverEnquirySchema>
): string {
  const normalized = [
    clientIp,
    data.fullName.toLowerCase(),
    data.companyName.toLowerCase(),
    data.mobileNumber.replaceAll(/\s+/g, ''),
    (data.email || '').toLowerCase(),
    data.enquiryType,
    (data.quantityMt || '').toLowerCase(),
    (data.deliveryLocation || '').toLowerCase(),
    (data.message || '').toLowerCase(),
  ].join('|');

  return crypto.createHash('sha256').update(normalized).digest('hex');
}

async function createServer() {
  if (process.argv.includes('--production')) {
    process.env.NODE_ENV = 'production';
  }
  const app = express();
  const isProd = isProductionMode();
  const port = Number(process.env.PORT || 3000);
  const publicDir = path.resolve(__dirname, 'public');
  const distPath = path.resolve(__dirname, 'dist');

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error(`[Startup] PORT must be a number between 1 and 65535 (got "${process.env.PORT}").`);
    process.exit(1);
  }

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
    const turnstileSecretConfigured = Boolean(
      process.env.TURNSTILE_SECRET_KEY?.trim()
    );
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      turnstileSiteKey: getTurnstileSiteKey(),
      turnstileRequired: turnstileSecretConfigured,
      emailConfigured: isEmailProviderConfigured(),
      siteUrl: getPublicBaseUrl(),
      ga4MeasurementId: getGa4MeasurementId(),
    });
  });

  app.post('/api/enquiry', async (req: Request, res: Response) => {
    try {
      const clientIp = getClientIp(req);

      const rate = checkRateLimit(clientIp, 5, 10 * 60 * 1000);
      if (!rate.allowed) {
        res.setHeader('Retry-After', String(rate.retryAfterSeconds));
        res.status(429).json({
          error:
            'Too many enquiry submissions from this network. Please wait a few minutes or call +91 9050150350.',
        });
        return;
      }

      const parsed = serverEnquirySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Please review the highlighted fields and try again.',
          fieldErrors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const data = parsed.data;

      // Honeypot check
      if (data.websiteUrl && data.websiteUrl.length > 0) {
        res.status(400).json({
          error: 'Submission rejected by spam protection.',
        });
        return;
      }

      // Cloudflare Turnstile verification (enforced when TURNSTILE_SECRET_KEY is configured)
      const turnstile = await verifyTurnstileToken(
        data.turnstileToken || '',
        clientIp
      );
      if (!turnstile.ok) {
        res.status(400).json({
          error:
            turnstile.error ||
            'Please complete the security verification check and try again.',
        });
        return;
      }

      // Duplicate submission guard
      const fingerprint = buildSubmissionFingerprint(clientIp, data);
      const duplicateCheck = hasDuplicateSubmission(fingerprint);
      if (duplicateCheck.duplicate) {
        res.setHeader('Retry-After', String(duplicateCheck.retryAfterSeconds));
        res.status(409).json({
          error:
            'This exact enquiry was already submitted a moment ago. Our trading desk will respond shortly, or call +91 9050150350 for urgent requirements.',
        });
        return;
      }

      const recipient =
        process.env.ENQUIRY_RECIPIENT_EMAIL?.trim() ||
        'mohantraderskarnal@gmail.com';
      const configuredFromEmail = process.env.ENQUIRY_FROM_EMAIL?.trim() || '';

      const submittedAtIst = new Date().toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'medium',
        timeStyle: 'medium',
      });

      const safeEnquiryType = sanitizeHeaderValue(data.enquiryType);
      const safeCompanyName = sanitizeHeaderValue(data.companyName);
      const subject = `New B2B Sugar Enquiry: ${safeEnquiryType} — ${safeCompanyName}`;

      const textBody = [
        'New Business Enquiry Received via Mohan Traders Website',
        '======================================================',
        `Full Name:           ${data.fullName}`,
        `Company Name:        ${data.companyName}`,
        `Mobile Number:       ${data.mobileNumber}`,
        `Email Address:       ${data.email || 'Not provided'}`,
        `Enquiry Type:        ${data.enquiryType}`,
        `Quantity Required:   ${data.quantityMt || 'Not specified'}`,
        `Delivery Location:   ${data.deliveryLocation || 'Not specified'}`,
        `Submitted At (IST):  ${submittedAtIst}`,
        '',
        'Message:',
        data.message || 'No additional message provided.',
      ].join('\n');

      const htmlBody = `
        <div style="font-family: Arial, sans-serif; color: #222C27; max-width: 620px; margin: 0 auto; border: 1px solid #E1E6E2; border-radius: 6px; overflow: hidden;">
          <div style="background-color: #103D30; color: #FFFFFF; padding: 20px 24px;">
            <p style="margin: 0; font-size: 11px; letter-spacing: 1.6px; color: #C5A46D; text-transform: uppercase;">Mohan Traders — B2B Sugar Enquiry</p>
            <h2 style="margin: 6px 0 0; font-size: 20px;">${escapeHtml(data.enquiryType)}</h2>
          </div>
          <div style="padding: 24px; background-color: #FFFFFF;">
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr><td style="padding: 8px 0; color: #68716D; width: 170px; border-bottom: 1px solid #EFF1EE;">Full Name</td><td style="padding: 8px 0; font-weight: 600; border-bottom: 1px solid #EFF1EE;">${escapeHtml(data.fullName)}</td></tr>
              <tr><td style="padding: 8px 0; color: #68716D; border-bottom: 1px solid #EFF1EE;">Company Name</td><td style="padding: 8px 0; font-weight: 600; border-bottom: 1px solid #EFF1EE;">${escapeHtml(data.companyName)}</td></tr>
              <tr><td style="padding: 8px 0; color: #68716D; border-bottom: 1px solid #EFF1EE;">Mobile Number</td><td style="padding: 8px 0; font-weight: 600; border-bottom: 1px solid #EFF1EE;">${escapeHtml(data.mobileNumber)}</td></tr>
              <tr><td style="padding: 8px 0; color: #68716D; border-bottom: 1px solid #EFF1EE;">Email Address</td><td style="padding: 8px 0; border-bottom: 1px solid #EFF1EE;">${escapeHtml(data.email || 'Not provided')}</td></tr>
              <tr><td style="padding: 8px 0; color: #68716D; border-bottom: 1px solid #EFF1EE;">Enquiry Type</td><td style="padding: 8px 0; border-bottom: 1px solid #EFF1EE;">${escapeHtml(data.enquiryType)}</td></tr>
              <tr><td style="padding: 8px 0; color: #68716D; border-bottom: 1px solid #EFF1EE;">Quantity Required</td><td style="padding: 8px 0; border-bottom: 1px solid #EFF1EE;">${escapeHtml(data.quantityMt || 'Not specified')}</td></tr>
              <tr><td style="padding: 8px 0; color: #68716D; border-bottom: 1px solid #EFF1EE;">Delivery Location</td><td style="padding: 8px 0; border-bottom: 1px solid #EFF1EE;">${escapeHtml(data.deliveryLocation || 'Not specified')}</td></tr>
              <tr><td style="padding: 8px 0; color: #68716D;">Submitted At (IST)</td><td style="padding: 8px 0;">${escapeHtml(submittedAtIst)}</td></tr>
            </table>
            <div style="margin-top: 18px; padding: 14px; background-color: #F8F8F4; border: 1px solid #E1E6E2; border-radius: 4px;">
              <p style="margin: 0 0 6px; font-size: 11px; letter-spacing: 1.2px; color: #68716D; text-transform: uppercase;">Message</p>
              <p style="margin: 0; white-space: pre-wrap; line-height: 1.55;">${escapeHtml(data.message || 'No additional message provided.')}</p>
            </div>
          </div>
        </div>
      `;

      const replyToAddress = data.email
        ? sanitizeHeaderValue(data.email)
        : undefined;

      if (process.env.RESEND_API_KEY?.trim()) {
        if (!configuredFromEmail || configuredFromEmail.includes('.example')) {
          console.error(
            '[Enquiry API] ENQUIRY_FROM_EMAIL must be set to a verified sender address before delivering via Resend.'
          );
          res.status(503).json({
            error:
              'The sender email address is not configured yet. Please reach us directly on +91 9050150350, WhatsApp, or mohantraderskarnal@gmail.com.',
          });
          return;
        }

        const resend = new Resend(process.env.RESEND_API_KEY.trim());
        const { error } = await resend.emails.send({
          from: configuredFromEmail,
          to: [recipient],
          replyTo: replyToAddress,
          subject,
          text: textBody,
          html: htmlBody,
        });

        if (error) {
          console.error('[Enquiry API] Resend delivery failed:', error);
          res.status(502).json({
            error:
              'Unable to deliver your enquiry email right now. Please call +91 9050150350 or message us on WhatsApp.',
          });
          return;
        }

        recordSubmissionFingerprint(fingerprint);
        res.status(200).json({ success: true });
        return;
      }

      if (
        process.env.SMTP_HOST?.trim() &&
        process.env.SMTP_USER?.trim() &&
        process.env.SMTP_PASS?.trim()
      ) {
        const smtpFrom =
          configuredFromEmail && !configuredFromEmail.includes('.example')
            ? configuredFromEmail
            : process.env.SMTP_USER.trim();

        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST.trim(),
          port: Number(process.env.SMTP_PORT || 465),
          secure: process.env.SMTP_SECURE !== 'false',
          auth: {
            user: process.env.SMTP_USER.trim(),
            pass: process.env.SMTP_PASS.trim(),
          },
        });

        await transporter.sendMail({
          from: smtpFrom,
          to: recipient,
          replyTo: replyToAddress,
          subject,
          text: textBody,
          html: htmlBody,
        });

        recordSubmissionFingerprint(fingerprint);
        res.status(200).json({ success: true });
        return;
      }

      console.error(
        '[Enquiry API] Email provider not configured. Set RESEND_API_KEY + ENQUIRY_FROM_EMAIL (or SMTP_* variables).'
      );
      res.status(503).json({
        error:
          'Online enquiry email delivery is awaiting server configuration. Please contact us directly on +91 9050150350, WhatsApp, or mohantraderskarnal@gmail.com.',
      });
    } catch (err) {
      console.error('[Enquiry API] Unexpected error:', err);
      res.status(500).json({
        error:
          'An unexpected error occurred while sending your enquiry. Please try again or reach us on +91 9050150350.',
      });
    }
  });

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (fs.existsSync(publicDir)) {
    app.use(
      express.static(publicDir, {
        index: false,
        maxAge: '1d',
      })
    );
  }

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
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
        const indexPath = path.resolve(__dirname, 'index.html');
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

  app.listen(port, '0.0.0.0', () => {
    console.log(
      `Mohan Traders server listening on port ${port} (${isProd ? 'production' : 'development'} mode)`
    );
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
