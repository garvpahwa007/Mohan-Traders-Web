# Mohan Traders Website: Developer Handover

This document lets a developer who was not involved in the original build take over
the project. It describes how the code is organised, where configuration lives, how an
enquiry travels through the system, and how to run, test, roll back and troubleshoot it.

For the owner's content editing guide, see `docs/OWNER_MAINTENANCE_GUIDE.md`.
For email, Resend, SMTP and Turnstile setup, see `docs/EMAIL_SETUP.md`.

---

## 1. Architecture overview

The site is a single-page React app (Vite build) served by one Express server. The
server also renders the SEO head and a small prerendered HTML block, so search engines
and social previews see the correct title, description, canonical URL and structured
data on a direct page load.

```
                          Browser
   +-----------------------------------------------------+
   |  React 19 SPA (src/)                                |
   |  - pages, components, forms, consent banner          |
   |  - react-router-dom 7 (BrowserRouter)               |
   |  - RouteMetaAndScroll: updates title, meta,         |
   |    canonical, JSON-LD on client-side navigation     |
   |  - imports shared/business.ts and shared/enquiry.ts |
   +----------------------------|------------------------+
                                | HTTPS
                                v
   +-----------------------------------------------------+
   |  Express server (server.ts)                         |
   |  - serves dist/ (production) or Vite middleware (dev)|
   |  - injects SEO head + prerender into index.html     |
   |  - sitemap.xml, robots.txt, 404 status             |
   |  - GET /api/config   (public, non-secret)           |
   |  - POST /api/enquiry (server/enquiry.ts)            |
   |        -> rate limit   (server/rateLimit.ts)        |
   |        -> honeypot, Zod validation (shared/enquiry) |
   |        -> Turnstile    (server/turnstile.ts)        |
   |        -> duplicate guard, email send              |
   |             (server/emailProvider.ts,               |
   |              server/enquiryEmail.ts)                |
   +-----------------------------|-----------------------+
                                 v
              Resend API  OR  SMTP server  (email delivery)
              Cloudflare Turnstile siteverify (bot check)
```

Shared code used by both sides:

```
shared/business.ts   public business facts, phone/WhatsApp/map/email links
shared/enquiry.ts    enquiry types, honeypot name, Zod schemas, form types
src/config/siteContent.ts  site content (imports shared/business.ts)
src/config/seo.ts          per-route SEO (imports shared/business.ts and siteContent)
```

---

## 2. Folder structure (current)

```
Mohan-Traders-Web/
├── public/                     Files served as-is at the site root
│   ├── images/                 Website photos (6 JPG files), referenced as /images/...
│   ├── favicon.ico, favicon.svg, favicon-16x16.png, favicon-32x32.png
│   ├── apple-touch-icon.png
│   └── og-mohan-traders.jpg    Social sharing image (1200 x 630)
├── shared/                     Code and data used by BOTH browser and server
│   ├── business.ts             Single source of truth for public business info
│   └── enquiry.ts              Enquiry types, honeypot name, Zod schemas
├── src/                        Browser application
│   ├── App.tsx                 Routes, layout, skip link, global widgets
│   ├── main.tsx                React entry point
│   ├── index.css               Tailwind theme (brand colours as tokens)
│   ├── components/             Reusable UI: Header, Footer, forms, modal, widgets
│   ├── pages/                  One file per route
│   ├── config/
│   │   ├── siteContent.ts      Navigation, FAQ, services, photos (alt text), steps
│   │   └── seo.ts              Per-route title, description, robots, JSON-LD builder
│   └── lib/
│       ├── analytics.ts        Consent-gated Google Analytics (GA4) loader
│       └── enquirySubmit.ts    Shared POST helper used by both enquiry forms
├── server/                     Server-only modules (never imported by src/)
│   ├── enquiry.ts              /api/enquiry handler, public config builder
│   ├── emailProvider.ts        Resend / SMTP senders, timeout, env parsing
│   ├── enquiryEmail.ts         Enquiry email HTML and text templates
│   ├── turnstile.ts            Turnstile verification
│   └── rateLimit.ts            Per-IP limit and duplicate submission windows
├── server.ts                   Express app, SEO injection, sitemap, startup checks
├── test/                       Automated tests (run by npm test)
│   ├── enquiry.test.ts         Enquiry workflow, rate limit, email templates
│   ├── business.test.ts        Business values, phone format, WhatsApp URL
│   ├── shared-enquiry.test.ts  Enquiry types and validation rules
│   ├── seo-consistency.test.ts Route SEO, canonicals, noindex, FAQ schema
│   ├── public-config.test.ts   No secrets in browser or shared code
│   └── assets.test.ts          Every referenced image and favicon exists
├── docs/
│   ├── EMAIL_SETUP.md          Email, Turnstile and hosting setup
│   ├── OWNER_MAINTENANCE_GUIDE.md
│   └── DEVELOPER_HANDOVER.md   This file
├── index.html                  Static fallback SEO head, Vite entry, favicon tags
├── vite.config.ts              Vite build (React, Tailwind, @ and @shared aliases)
├── tsconfig.json               TypeScript config (includes @shared/* path alias)
├── package.json                Scripts and dependencies
├── package-lock.json, bun.lock Lockfiles (keep both in sync)
├── .env.example                Template for environment variables (no secrets)
└── README.md
```

### Import rules (important)

| Who imports | Allowed | Not allowed |
|---|---|---|
| Browser code (`src/`) | `@shared/...` alias, `@/...` alias | anything in `server/` or `server.ts` |
| Server code (`server/`, `server.ts`) | Relative imports, for example `../shared/business.ts` | anything with `VITE_` secrets |
| `shared/` | Only plain TypeScript and `zod` | Node-only APIs, browser-only APIs, secrets |

Server code uses relative imports so that Node's TypeScript execution (`tsx`) resolves
them without a bundler. Browser code uses the `@shared` alias that Vite and `tsc` both
understand.

---

## 3. Main technologies

| Area | Technology | Version (package.json) |
|---|---|---|
| UI | React, react-dom | 19.x |
| Language | TypeScript | 7.x |
| Build | Vite (with `@vitejs/plugin-react`) | 8.x |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`) | 4.x |
| Routing | react-router-dom | 7.x |
| Animation | framer-motion | 15.x |
| Forms | react-hook-form, Zod 4, @hookform/resolvers | current |
| Icons | lucide-react | current |
| Server | Express | 4.x |
| Email | resend, nodemailer (SMTP) | current |
| Config | dotenv | current |
| Tests | Node test runner via `tsx --test` | (no separate test framework) |

Production dependencies are listed in `package.json` under `dependencies`. Everything
else is a build or test tool.

---

## 4. Configuration: public vs server-only

### 4.1 Public configuration (browser and server can read; not secret)

| Value | Location | Notes |
|---|---|---|
| Business name, phones, WhatsApp, public email, address, maps | `shared/business.ts` | See owner guide for editable values |
| Enquiry types, field rules, messages | `shared/enquiry.ts` | Used by browser form and server |
| Site content, FAQ, navigation | `src/config/siteContent.ts` | |
| SEO per route | `src/config/seo.ts` | |
| Turnstile site key (public) | `TURNSTILE_SITE_KEY` env, returned by `/api/config` | Safe for the browser |
| GA4 measurement ID | `GA4_MEASUREMENT_ID` env, returned by `/api/config` | Loaded only after consent |

### 4.2 Server-only configuration (never in the browser bundle)

Set these in the hosting platform's environment settings or in a local `.env`
(git-ignored). Never prefix a secret with `VITE_`.

| Variable | Required | Purpose |
|---|---|---|
| `SITE_URL` | Yes in production | Public origin, for example `https://www.example.com`. Used for canonical URLs, sitemap, robots and social tags |
| `PORT` | Usually set by host | Port the server listens on |
| `NODE_ENV` | Optional | `production` for production mode. `npm start` sets this |
| `TRUST_PROXY` | Only behind a proxy | Set to `1` when one proxy sits in front. `true` is rejected |
| `RESEND_API_KEY` | One email provider required | Resend API key. Preferred |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Alternative to Resend | SMTP delivery |
| `ENQUIRY_FROM_EMAIL` | Recommended | Sender address for enquiry emails |
| `ENQUIRY_RECIPIENT_EMAIL` | Optional | Private override of where enquiries are delivered. Defaults to the public business email from `shared/business.ts` |
| `TURNSTILE_SECRET_KEY` | Set with site key, or neither | Cloudflare Turnstile server verification |
| `TURNSTILE_SITE_KEY` | Set with secret key, or neither | Public key, also returned by `/api/config` |
| `GA4_MEASUREMENT_ID` | Optional | GA4 ID, for example `G-XXXXXXXXXX`. Analytics still needs visitor consent |
| `GSC_VERIFICATION_TOKEN` | Optional | Google Search Console verification meta tag value |

Startup validation (`validateStartupEnvironment` in `server.ts`) refuses to start in
production in two cases only: `SITE_URL` is missing or not `https://`, or `dist/index.html`
is missing (run `npm run build` first). Missing email or Turnstile settings only log
warnings at startup. The enquiry endpoint then returns `503` until they are fixed (see the
`[Enquiry config]` lines in the log). Setting only one of the two Turnstile keys refuses
enquiries and logs an error.

Note: the enquiry recipient default is `BUSINESS.contact.email`. The environment override
(`ENQUIRY_RECIPIENT_EMAIL`) keeps the public email and private delivery configuration
separate.

---

## 5. Enquiry workflow

1. The visitor fills in the form on `/contact-us` (`BusinessEnquiryForm`) or in the
   modal opened from "Enquire for Bulk Rates" and similar buttons (`EnquiryModal`).
2. The browser validates with the shared schema `enquiryFormSchema` (includes the
   honeypot field `websiteUrl`). Customer messages come from `shared/enquiry.ts`.
3. The form calls `postEnquiry()` in `src/lib/enquirySubmit.ts`, which sends
   `POST /api/enquiry` with the form values and `turnstileToken`.
4. The server (`server/enquiry.ts`) checks in this order:
   1. **Rate limit** per client IP (5 enquiries per 10 minutes). Returns `429`.
   2. **Honeypot.** If `websiteUrl` has a value, the request is rejected with a
      generic message. This happens before schema validation, so bots learn nothing.
   3. **Schema validation** with `enquirySchema` from `shared/enquiry.ts`. Returns
      `400` with `{ error, fieldErrors }`.
   4. **Configuration** check. If no email provider is configured, returns `503`.
   5. **Turnstile** verification when keys are configured. Returns `503` if the check
      cannot run, or `400` if the token fails.
   6. **Duplicate guard.** A fingerprint of client IP and enquiry data is reserved.
      Repeats return `409`.
   7. **Email send** through Resend or SMTP, with a 15-second timeout
      (`EMAIL_SEND_TIMEOUT_MS`).
      - Success: fingerprint kept as accepted, returns `200 { success, reference }`.
      - Provider failed cleanly: reservation released, returns `502`. The visitor can retry.
      - Timed out or outcome unclear: fingerprint marked unconfirmed, returns `502`
        with "could not confirm" wording. The email may have been sent, so the visitor
        should not be told to retry blindly.
5. On success, the browser navigates to `/thank-you` (noindex page).
6. On failure, the form keeps the visitor's values and shows the server message, with a
   WhatsApp and phone fallback. The Turnstile widget is reset when it is used.

The enquiry email is built by `server/enquiryEmail.ts` (subject, HTML, plain text). Brand
name comes from `shared/business.ts`. All user input is HTML-escaped.

### Field mapping (unchanged)

The enquiry type list (`ENQUIRY_TYPES` in `shared/enquiry.ts`) is the authoritative list.
A sugar page block titled **"Mill-Based Sugar Procurement"** (`src/pages/SugarTradingSupplyPage.tsx`,
block `mill-based-procurement`) sends the enquiry type **"Institutional Procurement"**.
No separate "Mill-Based Procurement" enquiry type exists. This mapping was kept as-is
rather than invented, and is an **owner decision**: confirm whether a new type is wanted.

---

## 6. Email provider workflow

- Provider selection: if `RESEND_API_KEY` is set, Resend is used. Otherwise SMTP is used
  when its variables are complete. Setting both is a configuration error.
- The sender is `ENQUIRY_FROM_EMAIL`. The recipient is `ENQUIRY_RECIPIENT_EMAIL` or the
  public business email.
- Timeouts: `raceWithTimeout` caps each send at 15 seconds.
- Startup logs show `[Enquiry config]` lines with the configuration state, without secrets.
- Full setup, DNS (SPF/DKIM) and live verification steps are in `docs/EMAIL_SETUP.md`.

---

## 7. Turnstile workflow

- Browser: `TurnstileWidget` loads the Cloudflare script and reads the public site key
  from `/api/config`.
- Server: `verifyTurnstileToken` calls Cloudflare's siteverify endpoint with the secret key.
- If neither key is set, verification is skipped with a warning in development. In
  production, a half-configured pair (one key only) refuses enquiries.
- Local testing: Cloudflare's always-pass test keys are described in `.env.example`.
  Never commit real keys.

---

## 8. SEO architecture

Three layers keep metadata correct:

1. **Server, direct page load.** `server.ts` reads `PAGE_SEO` and `getSeoForPath()`
   from `src/config/seo.ts`, builds the head (title, description, canonical, robots,
   Open Graph, Twitter, JSON-LD) and injects it between `<!--SEO_HEAD_START-->` and
   `<!--SEO_HEAD_END-->` in `index.html`. The prerender block between
   `<!--SEO_PRERENDER-->` markers holds the visible key text for crawlers.
2. **Client, router navigation.** `RouteMetaAndScroll` in `App.tsx` updates the same
   values from `getSeoForPath()` when the route changes without a full reload.
3. **Static fallback.** `index.html` keeps the home page title and description. A test
   (`seo-consistency.test.ts`) checks that these match `PAGE_SEO['/']`.

Other rules:

- `/thank-you` and unknown routes (`/404`) are `noindex, nofollow` and return 404 for
  unknown paths. They are not in `sitemap.xml`.
- `sitemap.xml` is generated from `SITEMAP_PATHS` (indexable pages only) using `SITE_URL`.
- `SITE_URL` is trusted only from configuration. The request host is never used for
  canonical URLs.
- FAQ structured data is generated from `FAQ_ITEMS` in `siteContent.ts`, the same array
  the homepage displays. It cannot drift.
- Organization and LocalBusiness data use `shared/business.ts`.

---

## 9. Asset management

- All website photos are in `public/images/`. Files are served from `/images/<name>.jpg`.
- Photo references are in `MEDIA_ASSETS` (`src/config/siteContent.ts`), with alt text and
  object-position. The hero image is also preloaded by `server.ts` using `MEDIA_ASSETS`.
- Favicons and the social sharing image are in `public/`. `SOCIAL_IMAGE` in
  `shared/business.ts` holds its path, size and alt text.
- Vite copies `public/` into `dist/` automatically. No custom copy plugin is used.
- Hero video drop-in: `public/videos/hero-sugar-loop.mp4` (not in the repo yet). `HERO_VIDEO_SRC`
  in `siteContent.ts` points to it. `HomeHero.tsx` mounts the `<video>` only when the user does
  not prefer reduced motion, and shows it only after `onPlaying`. A missing file leaves the poster
  (`MEDIA_ASSETS.heroPoster`, `public/images/hero-poster.jpg`) in place. The missing `.mp4` returns
  a plain 404 from the server, never HTML.
- Homepage first paint: `index.html` contains a static copy of the hero (classes and sizes
  mirror `HomeHero.tsx`). A synchronous script in `<head>` sets `data-route` before paint: the
  shell shows only on `/`, the SEO prerender text is visually hidden there (it stays in the DOM for
  crawlers), and the hero image preload is added only on `/`. When the hero design changes, update
  both `HomeHero.tsx` and the shell in `index.html`, then check CLS = 0.
- Motion uses `LazyMotion` with `domAnimation` and `m.*` components. Do not import `motion` from
  framer-motion or use `layoutId`, `drag` or `layout` props without switching to `domMax`.
- Photos ship in three formats. Each JPEG in `public/images/` has `.webp` and `.avif` siblings,
  plus `-1200` versions for phones. `CommercialImage` renders them in a `<picture>` element. After
  adding or replacing a photo, run `python3 scripts/optimize-images.py` (needs Pillow).
- `test/assets.test.ts` checks that every referenced image exists and that the favicon set is present.

---

## 10. Development commands

| Command | What it does |
|---|---|
| `npm ci` | Clean install from `package-lock.json`. Use this, not `npm install`, on a fresh copy |
| `npm run dev` | Development server (Express + Vite middleware, hot reload). Default port 3000 |
| `npm run typecheck` | TypeScript check with no output (`tsc --noEmit`) |
| `npm test` | Runs all `test/*.test.ts` files with the Node test runner |
| `npm run build` | Production build into `dist/` |
| `npm start` | Production server (serves `dist/`). Requires `SITE_URL` and a built `dist/` |
| `npm run preview` | Vite preview of `dist/` (no server-side enquiry handling) |
| `npm run clean` | Deletes `dist/` only |
| `npm run lint` | Same as `typecheck` |

Bun is also supported for install, typecheck, build and tests (`bun install --frozen-lockfile`).
Keep `bun.lock` and `package-lock.json` updated together when dependencies change.

---

## 11. Testing

`npm test` runs these automated tests (Node test runner, no browser):

- `enquiry.test.ts`: enquiry handler, honeypot, rate limit, duplicate guard, Turnstile
  states, email template escaping and content.
- `business.test.ts`: business values, phone format, `tel:`/`mailto:` and WhatsApp URLs,
  map URLs, address, experience claims.
- `shared-enquiry.test.ts`: enquiry types, honeypot name, schema messages and limits.
- `seo-consistency.test.ts`: route titles, descriptions, canonicals, noindex, sitemap,
  FAQ and JSON-LD consistency, `index.html` fallback.
- `public-config.test.ts`: no secret names or key-shaped values in `src/` or `shared/`,
  no `VITE_` secrets, no browser imports of server code, `.env` git-ignored.
- `assets.test.ts`: images and favicons exist and have the expected format.

### Browser checks (not part of `npm test`)

Browser checks (keyboard, layout, consent, modal and drawer focus, responsive overflow,
axe accessibility) are **separate** scripts. They need Google Chrome and are documented in
section 16 below. They are not run by `npm test`.

---

## 12. Deployment requirements

- Node.js (current LTS recommended, the version used by the team is recorded in the
  hosting dashboard) and npm, or Bun.
- Build step: `npm ci && npm run build`.
- Start step: `npm start` (sets production mode). The host must set `PORT` (usually automatic)
  and `SITE_URL`.
- The server must be able to reach the email provider (Resend API or SMTP host) and
  Cloudflare (Turnstile), if enabled.
- Single process. Rate limit and duplicate guard are in memory (section 13).
- HTTPS is required in production (`SITE_URL` must start with `https://`).

### 12.1 Vercel (serverless)

- `vercel.json` builds with `npm run build` (`npm ci` install), serves static files from `dist/`,
  and sends `/api/*`, `/robots.txt`, `/sitemap.xml` and every other non-file path to the function
  `api/index.ts`. Page paths go to the function, not to a plain `index.html`, so per-route SEO
  still reaches direct loads.
- `api/index.ts` builds the Express app once per instance with `createApp({ root })` from
  `server.ts`. `createApp` does not call `listen()`. `npm run dev` and `npm start` still start
  the server, because `server.ts` starts only when it is the entry point.
- Set these in the Vercel dashboard (Production): `SITE_URL` (https), `TRUST_PROXY=1`, email
  provider variables (Resend or SMTP), and Turnstile keys if enabled. Never use the `VITE_` prefix
  for secrets.
- Rate limits and the duplicate guard are in memory per function instance. On Vercel they reset
  when an instance is recycled and are not shared across instances. Treat them as best-effort
  spam reduction, not a hard limit.
- After deploy, check `https://<site>/api/config` returns JSON, and that `/api/enquiry` returns
  JSON for an invalid body. `test/vercel-app.test.ts` covers the routing rules locally.

---

## 13. Known limitations

- **In-memory storage.** Rate limits and duplicate-submission windows live in process memory.
  They reset on restart and are not shared between instances. Run one instance, or accept
  that limits are per instance.
- **No enquiry database.** Each enquiry exists only as an email (and a log line). If email
  fails, the enquiry is not stored anywhere else. The visitor is offered WhatsApp and phone.
- **Single email recipient.** One business address receives enquiries.
- **Client-rendered pages.** Only the SEO head and key prerender text are server-rendered.
  The rest is rendered by React after JavaScript loads. This is acceptable for the current
  content but limits what non-JavaScript crawlers see.
- **Prose address and business text in components.** The shared business file drives
  links, structured data, emails and many labels. Some descriptive sentences in pages
  (for example "Gur Mandi Road, Chaura Bazar" in `HomeHero.tsx`, `Footer.tsx`, `ContactUsPage.tsx`,
  `AboutUsPage.tsx`, `HomePage.tsx`) are written directly in components. Changing the
  address requires updating those files too. This was intentionally kept as copy and is
  listed under outstanding items.
- **WhatsApp number is tied to the primary phone.** `contact.whatsappNumber` is derived
  from `PRIMARY_PHONE_E164`. A separate WhatsApp number needs a small code change.
- **Page-specific content in components.** The sugar trading page's service blocks are
  defined in `src/pages/SugarTradingSupplyPage.tsx`, not in `siteContent.ts`.
- **Build size.** The main bundle is above Vite's 500 kB warning threshold. Code splitting
  and asset optimisation are Phase 5 work.
- **External resources.** Google Fonts and Google Maps load from third-party hosts. If they
  are blocked, the fallback fonts and an empty map frame appear.
- **Automated coverage.** Tests do not send real email, call Turnstile or run a real browser.
  Those are verified manually (section 16 and `docs/EMAIL_SETUP.md`).

---

## 14. Rollback procedure

1. Identify the last good commit: `git log --oneline -10`.
2. Create a rollback branch so nothing is lost: `git switch -c rollback/<date>`.
3. Revert the bad change (preferred, keeps history):
   `git revert <bad-commit>`
   Or return a single file: `git checkout <good-commit> -- <path>`.
4. Run `npm ci`, `npm run typecheck`, `npm test`, `npm run build`.
5. Deploy the reverted build through the hosting dashboard.
6. After deployment, test the contact form, phone and WhatsApp buttons, and one page load
   with `curl -I https://<domain>/`.
7. Do not force-push or rewrite shared history. Do not delete the bad commit.

Phase commits for this project: Phase 1 `fb48dfd`, Phase 2 `6eabf3e`, Phase 3 `faa4d18`.
Original main: `2bb6972`.

---

## 15. Recommended maintenance practices

- Keep dependencies current, one major version at a time, with the full test suite run.
- Run `npm audit --omit=dev` before each release.
- Keep `.env` out of git. Store production secrets only in the hosting dashboard.
- Review the owner's content changes with `git diff` before building.
- Update `SITE_URL` only when the live domain changes, and re-check sitemap and canonical
  URLs afterwards.

---

## 16. Browser checks (separate, documented)

These are the Phase 3 and Phase 4 checks, kept as scripts for manual reruns. They need
Google Chrome installed. The default path is `/usr/bin/google-chrome`; set `CHROME_PATH` to use another. The two packages are installed by `npm ci` (see section 16.2).

They drive a running server through the `BASE` environment variable and abort every
external request (fonts, maps, WhatsApp, Google Analytics) so no real service is contacted.
The enquiry endpoint is mocked, so no real enquiry is sent.

Scripts (in `scripts/browser-checks/`):

- `behave.mjs`: skip link, landmarks, drawer, modal, forms, mocked success, failure and retry,
  WhatsApp and phone links, sticky bar, favicons. Prints `N/N passed`.
- `followup.mjs`: tooltip and privacy wording, Shift+Tab containment in the modal and
  drawer, FAQ keyboard behaviour, consent banner spacing against the sticky bar at narrow
  widths, consent-gated analytics. Needs a second server with a test GA ID (section 16.3).
- `responsive.mjs`: horizontal overflow checks across routes and widths.
- `axe.mjs`: axe-core accessibility scan across routes and widths (`ROUTES` and `WIDTHS`
  environment variables).

### 16.1 Run

```
npm run build
SITE_URL=https://www.example.com PORT=3100 npm start &
BASE=http://localhost:3100 node scripts/browser-checks/behave.mjs
BASE=http://localhost:3100 node scripts/browser-checks/responsive.mjs
BASE=http://localhost:3100 node scripts/browser-checks/axe.mjs
```

### 16.2 Dependencies

Two development-only packages are declared in `package.json` and installed by `npm ci`:

- `puppeteer-core` (pinned 25.19.0) drives an existing Chrome. It does not download a browser.
  Chosen because it needs no bundled Chromium, so the repository size stays small.
  Version 25.19.0 is used rather than the newest release because the newest had been published
  less than two weeks earlier, and an older major version carried high-severity advisories
  in its transitive dependencies.
- `axe-core` (pinned 4.10.3) runs the accessibility rules inside the page.

Neither is shipped to production. `npm audit --omit=dev` covers production only; run plain
`npm audit` to include these.

### 16.3 Consent and analytics check

`followup.mjs` needs a second server with a local test measurement ID. Use a clearly fake ID:

```
GA4_MEASUREMENT_ID=G-TESTLOCAL00 SITE_URL=https://www.example.com PORT=3102 npm start &
BASE=http://localhost:3100 GA_BASE=http://localhost:3102 node scripts/browser-checks/followup.mjs
```

The Google script request is intercepted and aborted. No analytics data is sent.

---

## 17. Troubleshooting

| Symptom | Likely cause and check |
|---|---|
| `npm start` exits with "SITE_URL is required" | Set `SITE_URL=https://...` for production |
| Enquiry returns 503 | Email provider or Turnstile not configured. Check `[Enquiry config]` lines in the startup log |
| Enquiry returns 400 with `fieldErrors` | Validation failed. Check the field messages from `shared/enquiry.ts` |
| Enquiry returns 429 | Same IP sent too many enquiries (5 per 10 minutes). Wait or restart in development |
| Enquiry returns 409 | Duplicate of a recent enquiry from the same IP |
| Enquiry returns 502 "could not confirm" | Email outcome unclear. Check the provider dashboard and inbox before asking the visitor to resubmit |
| Build warns about chunk size | Known. Phase 5 work. Not an error |
| Photo missing | Check the file exists in `public/images/` and the `src` in `MEDIA_ASSETS` matches |
| Phone or WhatsApp shows old number | Rebuild and redeploy. Check `shared/business.ts` |
| Title or description wrong on direct load | Check `PAGE_SEO` in `seo.ts` and run `npm test` (seo-consistency tests) |
| Shows old page after deploy | Browser cache. Hard refresh. Check the hosting cache |
| `npm ci` fails with peer dependency errors | Do not use `--legacy-peer-deps` or `--force`. Check the Node version and the lockfile |
| Turnstile widget missing | `TURNSTILE_SITE_KEY` not set, or key not returned by `/api/config` |
| Analytics never loads | Needs `GA4_MEASUREMENT_ID` and visitor consent via "Accept Analytics" |

---

## 18. Outstanding audit items

**Phase 5 (performance):**
- Image compression and WebP/AVIF with responsive sizes.
- Main bundle size (Vite chunk warning) and code splitting.
- Mobile Contact page performance and Total Blocking Time (see the Phase 4 report, section 13).
- Font loading strategy.

**Phase 6 (business information and content):**
- Owner decision on the "Mill-Based Sugar Procurement" enquiry type mapping (section 5).
- Move the address and other repeated prose in components into shared content, if the
  owner wants address changes in one place.
- Separate WhatsApp number from the primary phone, if required.
- Review any claims (for example "40+ years") with the owner before any change.

**Phase 7 (hosting and deployment):**
- Choose and configure the production host, environment variables and domain.
- Replace in-memory rate limit and duplicate guard if more than one instance is needed.
- DNS, SSL and email authentication records (SPF, DKIM, DMARC).

**Verification still needed outside this repository:**
- Real device testing on iOS and Android (Safari and Chrome), including the sticky bar,
  drawer and consent banner.
- Live email delivery and Turnstile verification with real keys (never tested with real customer data).
- Google Search Console submission and rich-result check after launch.
- Fonts and maps verified on a network that allows them.
