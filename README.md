# Mohan Traders Website

Marketing and enquiry website for Mohan Traders, a sugar trading business in Karnal, Haryana. It is a single-page React app with a small Express server. The server renders SEO metadata for each route, serves `sitemap.xml` and `robots.txt`, and handles the B2B enquiry form.

## Stack

| Area | Technology |
| --- | --- |
| UI | React 19, TypeScript, Tailwind CSS 4, framer-motion, lucide-react |
| Routing | react-router-dom 7 |
| Forms | react-hook-form with Zod validation (client and server) |
| Build | Vite 8 |
| Server | Express 4 (`server.ts`), run with Node.js (production) or tsx (development) |
| Email | Resend (preferred) or SMTP via nodemailer |
| Spam protection | Cloudflare Turnstile (optional) and a honeypot field |

## Requirements

- **Node.js 22.18.0 or newer.** The server runs TypeScript directly with `node server.ts`, which needs Node's built-in type stripping (enabled by default from 22.18.0).
- **npm** is the primary package manager. The repository includes `package-lock.json`. `bun.lock` is kept in sync for Bun users. Use one of them, not both.

## Quick start (local development)

```bash
git clone https://github.com/garvpahwa007/Mohan-Traders-Web.git
cd Mohan-Traders-Web
npm ci                 # install exact versions from package-lock.json
cp .env.example .env   # optional for local development, see "Environment"
npm run dev            # http://localhost:3000
```

`npm run dev` starts the Express server with Vite in middleware mode, so hot reload works. No environment variables are required in development. Without `SITE_URL`, canonical URLs use `http://localhost:<PORT>`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with Vite middleware and hot reload |
| `npm run build` | Builds the production frontend into `dist/` |
| `npm start` | Runs the production server. Requires a completed `npm run build` and a valid `SITE_URL`. Serves `dist/` only. |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`). `npm run lint` is an alias. |
| `npm run preview` | Vite preview of `dist/` (frontend only, no API) |
| `npm run clean` | Deletes `dist/` |

## Environment

All variables are documented in `.env.example`, grouped by purpose. Never commit a real `.env` file or real keys.

| Group | Variables | Required? |
| --- | --- | --- |
| Production | `SITE_URL`, `PORT`, `TRUST_PROXY`, `NODE_ENV` | `SITE_URL` is required in production |
| Enquiry delivery | `ENQUIRY_FROM_EMAIL`, `ENQUIRY_RECIPIENT_EMAIL`, `RESEND_API_KEY` or `SMTP_*` | One provider is required for the form to send. Without one, the form returns HTTP 503. |
| Spam protection | `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Optional, strongly recommended. Set both or neither. |
| Optional | `GA4_MEASUREMENT_ID`, `GSC_VERIFICATION_TOKEN` | Optional |

Key rules:

- `SITE_URL` must be the bare public origin, for example `https://www.example.com`. No path, no trailing slash, and it must use `https://` in production. The server exits at startup if it is wrong.
- `TRUST_PROXY` is empty by default. Set it to `1` when the server sits behind exactly one reverse proxy or load balancer (most hosting platforms). Leave it empty if the server receives connections directly. `true` is rejected because it would let clients spoof their IP and bypass rate limiting.
- Variables with `VITE_` prefixes are visible in the browser. Keep secrets (`RESEND_API_KEY`, `SMTP_PASS`, `TURNSTILE_SECRET_KEY`) without that prefix.
- Startup prints warnings for missing optional services (email provider, half-configured Turnstile) instead of failing.

## Production deployment

1. Install dependencies: `npm ci`.
2. Set environment variables on the host (at minimum `SITE_URL`, plus one email provider for the enquiry form, and `TRUST_PROXY=1` if the host uses a proxy).
3. Build: `npm run build`.
4. Start: `npm start`. The server reads `PORT` (default 3000) and listens on all interfaces.

The server only starts when `SITE_URL` is valid and `dist/index.html` exists. If either check fails, it prints a clear `[Startup]` message and exits.

### Deployment checklist

- [ ] `npm ci` and `npm run build` succeed on the host's Node version (22.18.0+)
- [ ] `SITE_URL` is the final public `https://` domain
- [ ] An email provider is configured and `ENQUIRY_FROM_EMAIL` is on a verified domain
- [ ] Turnstile keys are set (both) if spam protection is wanted
- [ ] `TRUST_PROXY=1` is set when behind a proxy, so rate limits use real client IPs
- [ ] `GET /sitemap.xml` and `GET /robots.txt` show the production domain
- [ ] A test enquiry is sent to a test recipient, not the live business inbox
- [ ] Google Search Console verification token is set, if you verify through a meta tag

## Email configuration

- **Resend (preferred):** set `RESEND_API_KEY` and `ENQUIRY_FROM_EMAIL` to an address on a domain verified in Resend.
- **SMTP (fallback):** used only when `RESEND_API_KEY` is empty. Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`. If `ENQUIRY_FROM_EMAIL` is empty, `SMTP_USER` is the sender.
- Enquiries go to `ENQUIRY_RECIPIENT_EMAIL`. If empty, the server uses the business address built into the code.

## Project structure

```
server.ts             Express server: SEO HTML, sitemap, robots, API, dev/prod serving
server/rateLimit.ts   In-memory rate limit and duplicate-submission guard
src/                  React application (pages, components, config, validation)
src/config/           Business content (siteContent.ts) and SEO data (seo.ts)
src/assets/           Images and media, copied into dist/ at build time
index.html            HTML template; the server injects per-route SEO tags
vite.config.ts        Vite build and dev configuration
.env.example          Environment variable template
metadata.json         Metadata used by Google AI Studio (keep this file)
```

Business information (phone numbers, address, email, WhatsApp number) lives in `src/config/siteContent.ts` and `src/config/seo.ts`. The server also contains the enquiry type list and the default recipient email, so update those three places together when business details change.

## API

| Method and path | Purpose |
| --- | --- |
| `GET /api/config` | Public, non-secret settings used by the frontend (Turnstile site key, GA4 ID, `siteUrl`) |
| `POST /api/enquiry` | Validates and sends an enquiry email. Rate limited to 5 submissions per 10 minutes per client IP. |
| `GET /sitemap.xml`, `GET /robots.txt` | Generated from `SITE_URL` |

Unknown `/api/*` routes return a JSON 404.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| `npm ci` fails with ERESOLVE | Use npm 10+ with the committed `package-lock.json`. Do not add `--force` or `--legacy-peer-deps`. |
| `npm start` says SITE_URL is required | Set `SITE_URL=https://your-domain` in the host environment. |
| `npm start` says dist/index.html not found | Run `npm run build` first. |
| Enquiry form shows an error and returns 503 | No email provider is configured. Set `RESEND_API_KEY` + `ENQUIRY_FROM_EMAIL`, or the `SMTP_*` variables. |
| Enquiry form returns 429 | Rate limit reached for that IP. Wait 10 minutes. Behind a proxy, check `TRUST_PROXY`. |
| All visitors share one rate-limit bucket | `TRUST_PROXY` is not set behind a proxy. Set `TRUST_PROXY=1`. |
| Canonical URLs show localhost in production | `SITE_URL` is not set on the host. |
| Google Fonts or Maps look wrong | Those are third-party services. Check network access to fonts.googleapis.com and maps.google.com. |

## Maintenance notes

- Rate limiting and duplicate-submission tracking are in memory. They reset on restart and are per instance. Scaling to several instances needs a shared store, which is out of scope for the current site.
- Keep dependencies updated with `npm outdated` and `npm audit`. Test after each upgrade with `npm run typecheck`, `npm run build`, and a manual check of the enquiry form.
- The frontend bundle is about 650 kB before gzip. Vite warns about this during build. It does not block deployment.
- There is no automated test suite yet.
