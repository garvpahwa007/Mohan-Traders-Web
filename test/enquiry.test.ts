// Enquiry workflow tests. Run with: npm test
// All external services are mocked. No email is sent and no Cloudflare request is made.
import { after, afterEach, before, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import express from 'express';
import {
  createEnquiryHandler,
  getPublicEnquiryConfig,
  jsonErrorHandler,
} from '../server/enquiry.ts';
import {
  createResendSender,
  createSmtpSender,
  getEmailConfigStatus,
  type EmailSender,
  type OutgoingEnquiryEmail,
  type SendOutcome,
} from '../server/emailProvider.ts';
import { buildEnquiryEmail, escapeHtml, toWhatsAppDigits } from '../server/enquiryEmail.ts';
import { getTurnstileStatus, verifyTurnstileToken } from '../server/turnstile.ts';
import { resetRateLimitStateForTests } from '../server/rateLimit.ts';

const silentLogger = { info() {}, warn() {}, error() {} };

type Env = Record<string, string | undefined>;

const RESEND_ENV: Env = {
  RESEND_API_KEY: 're_test_placeholder_key',
  ENQUIRY_FROM_EMAIL: 'Mohan Traders <enquiries@verified-test-domain.example.org>',
  ENQUIRY_RECIPIENT_EMAIL: 'inbox@test-domain.example.org',
};
const TURNSTILE_ENV: Env = {
  TURNSTILE_SITE_KEY: 'site-key-placeholder',
  TURNSTILE_SECRET_KEY: 'secret-key-placeholder',
};

function validPayload(overrides: Record<string, unknown> = {}) {
  return {
    fullName: 'Test Person',
    companyName: 'Sample Traders Pvt Ltd',
    mobileNumber: '+91 90000 00000',
    email: 'buyer@example.com',
    enquiryType: 'Bulk Sugar Requirement',
    quantityMt: '25 MT',
    deliveryLocation: 'Karnal',
    message: 'Please share rates for a full truckload.',
    privacyAccepted: true,
    websiteUrl: '',
    turnstileToken: '',
    ...overrides,
  };
}

function recordingSender(
  outcome: SendOutcome | (() => Promise<SendOutcome>) = {
    status: 'accepted',
    providerId: 'test-id',
  }
) {
  const sent: OutgoingEnquiryEmail[] = [];
  const sender: EmailSender = {
    provider: 'resend',
    async send(email) {
      sent.push(email);
      return typeof outcome === 'function' ? outcome() : outcome;
    },
  };
  return { sender, sent };
}

const verifyFetch = (success: boolean, calls: Array<{ url: string; body: string }> = []) =>
  (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), body: String(init?.body ?? '') });
    return new Response(JSON.stringify({ success }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }) as unknown as typeof fetch;

function buildApp(options: {
  env: Env;
  isProduction?: boolean;
  sender?: EmailSender | null;
  fetchImpl?: typeof fetch;
  logs?: string[];
}) {
  const logs = options.logs;
  const logger = logs
    ? {
        info: (m: string) => logs.push(m),
        warn: (m: string) => logs.push(m),
        error: (m: string) => logs.push(m),
      }
    : silentLogger;
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '64kb' }));
  app.post(
    '/api/enquiry',
    createEnquiryHandler({
      env: options.env,
      isProduction: options.isProduction ?? false,
      sender: options.sender,
      fetchImpl: options.fetchImpl,
      logger,
    })
  );
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });
  app.use(jsonErrorHandler);
  return app;
}

async function startServer(app: express.Express): Promise<{ url: string; close: () => Promise<void> }> {
  const server: Server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

async function post(url: string, body: unknown, rawBody?: string) {
  const response = await fetch(`${url}/api/enquiry`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: rawBody ?? JSON.stringify(body),
  });
  const text = await response.text();
  let json: Record<string, unknown> | null = null;
  try {
    json = JSON.parse(text) as Record<string, unknown>;
  } catch {
    json = null;
  }
  return { status: response.status, contentType: response.headers.get('content-type') ?? '', json, text };
}

beforeEach(() => {
  resetRateLimitStateForTests();
});

describe('enquiry validation', () => {
  let server: { url: string; close: () => Promise<void> };
  let sent: OutgoingEnquiryEmail[];

  before(async () => {
    const rec = recordingSender();
    sent = rec.sent;
    server = await startServer(
      buildApp({ env: { ...RESEND_ENV }, sender: rec.sender, isProduction: false })
    );
  });
  after(async () => server.close());
  afterEach(() => {
    sent.length = 0;
    resetRateLimitStateForTests();
  });

  test('valid payload is accepted and returns a reference', async () => {
    const r = await post(server.url, validPayload());
    assert.equal(r.status, 200);
    assert.equal(r.json?.success, true);
    assert.match(String(r.json?.reference), /^MT-\d{8}-[0-9A-F]{6}$/);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].idempotencyKey, r.json?.reference);
    assert.equal(sent[0].replyTo, 'buyer@example.com');
  });

  test('missing required fields return 400 with field errors', async () => {
    const r = await post(server.url, { privacyAccepted: true });
    assert.equal(r.status, 400);
    assert.ok(r.json?.fieldErrors);
    const fields = r.json?.fieldErrors as Record<string, unknown>;
    assert.ok(fields.fullName);
    assert.ok(fields.companyName);
    assert.ok(fields.mobileNumber);
    assert.ok(fields.enquiryType);
    assert.equal(sent.length, 0);
  });

  test('invalid email format is rejected', async () => {
    const r = await post(server.url, validPayload({ email: 'not-an-email' }));
    assert.equal(r.status, 400);
    assert.ok((r.json?.fieldErrors as Record<string, unknown>).email);
    assert.equal(sent.length, 0);
  });

  test('invalid phone format is rejected', async () => {
    const r = await post(server.url, validPayload({ mobileNumber: 'call me' }));
    assert.equal(r.status, 400);
    assert.ok((r.json?.fieldErrors as Record<string, unknown>).mobileNumber);
    assert.equal(sent.length, 0);
  });

  test('privacy consent must be accepted', async () => {
    const r = await post(server.url, validPayload({ privacyAccepted: false }));
    assert.equal(r.status, 400);
    assert.ok((r.json?.fieldErrors as Record<string, unknown>).privacyAccepted);
  });

  test('honeypot filled: rejected generically and no email is sent', async () => {
    const r = await post(server.url, validPayload({ websiteUrl: 'http://spam.example' }));
    assert.equal(r.status, 400);
    assert.equal(r.json?.fieldErrors, undefined, 'honeypot must not expose field details');
    assert.doesNotMatch(r.text, /honeypot|spam protection|websiteUrl/i);
    assert.equal(sent.length, 0);
  });

  test('malformed JSON returns a JSON 400, not an HTML page', async () => {
    const r = await post(server.url, null, '{"fullName": ');
    assert.equal(r.status, 400);
    assert.match(r.contentType, /application\/json/);
    assert.ok(r.json?.error);
    assert.doesNotMatch(r.text, /<html|at .*\.ts:/i, 'no HTML or stack trace');
  });

  test('oversized body returns a JSON 413', async () => {
    const r = await post(server.url, null, JSON.stringify({ message: 'x'.repeat(70_000) }));
    assert.equal(r.status, 413);
    assert.match(r.contentType, /application\/json/);
    assert.ok(r.json?.error);
  });

  test('unknown API route returns JSON 404', async () => {
    const response = await fetch(`${server.url}/api/unknown`);
    assert.equal(response.status, 404);
    assert.match(response.headers.get('content-type') ?? '', /application\/json/);
  });
});

describe('email configuration and delivery', () => {
  test('missing email configuration returns 503 and sends nothing', async () => {
    const server = await startServer(buildApp({ env: {}, sender: null }));
    try {
      const r = await post(server.url, validPayload());
      assert.equal(r.status, 503);
      assert.match(String(r.json?.error), /temporarily unavailable/);
      assert.doesNotMatch(r.text, /RESEND|SMTP|ENQUIRY_/);
    } finally {
      await server.close();
    }
  });

  test('email status reports missing provider and invalid sender', () => {
    assert.ok(getEmailConfigStatus({}).errors.length > 0);
    const noFrom = getEmailConfigStatus({ RESEND_API_KEY: 'k' });
    assert.ok(noFrom.errors.some((e) => e.includes('ENQUIRY_FROM_EMAIL')));
    const exampleFrom = getEmailConfigStatus({
      RESEND_API_KEY: 'k',
      ENQUIRY_FROM_EMAIL: 'x@yourdomain.example',
    });
    assert.ok(exampleFrom.errors.length > 0);
    const ok = getEmailConfigStatus(RESEND_ENV);
    assert.deepEqual(ok.errors, []);
    assert.equal(ok.provider, 'resend');
    assert.equal(ok.recipient, 'inbox@test-domain.example.org');
  });

  test('SMTP is used only when Resend is not configured', () => {
    const status = getEmailConfigStatus({
      SMTP_HOST: 'smtp.example.org',
      SMTP_USER: 'mailer@example.org',
      SMTP_PASS: 'placeholder',
    });
    assert.equal(status.provider, 'smtp');
    assert.equal(status.sender, 'mailer@example.org');
    assert.deepEqual(status.errors, []);
  });

  test('successful mocked delivery returns 200 and public config reports email configured', async () => {
    const rec = recordingSender({ status: 'accepted', providerId: 'abc' });
    const server = await startServer(buildApp({ env: RESEND_ENV, sender: rec.sender }));
    try {
      const r = await post(server.url, validPayload());
      assert.equal(r.status, 200);
      assert.equal(rec.sent.length, 1);
    } finally {
      await server.close();
    }
    assert.equal(getPublicEnquiryConfig(RESEND_ENV, false).emailConfigured, true);
  });

  test('failed mocked delivery returns 502 and allows an immediate retry', async () => {
    let attempt = 0;
    const rec = recordingSender(async () =>
      attempt++ === 0
        ? { status: 'failed', reason: 'Resend rejected the email (validation_error).' }
        : { status: 'accepted', providerId: 'retry-id' }
    );
    const server = await startServer(buildApp({ env: RESEND_ENV, sender: rec.sender }));
    try {
      const first = await post(server.url, validPayload());
      assert.equal(first.status, 502);
      assert.match(String(first.json?.error), /Unable to deliver/);
      assert.doesNotMatch(String(first.json?.error), /validation_error|Resend/);

      const retry = await post(server.url, validPayload());
      assert.equal(retry.status, 200, 'a definite failure must not block the customer retry');
      assert.equal(rec.sent.length, 2);
    } finally {
      await server.close();
    }
  });

  test('provider timeout is reported as unconfirmed, is not retried, and blocks identical resubmission', async () => {
    let calls = 0;
    const neverResolves = { emails: { send: () => { calls++; return new Promise<never>(() => {}); } } };
    const sender = createResendSender({
      from: 'enquiries@test-domain.example.org',
      to: 'inbox@test-domain.example.org',
      timeoutMs: 40,
      client: neverResolves,
    });
    const server = await startServer(buildApp({ env: RESEND_ENV, sender }));
    try {
      const first = await post(server.url, validPayload());
      assert.equal(first.status, 502);
      assert.equal(first.json?.code, 'delivery_unconfirmed');
      assert.equal(calls, 1, 'an uncertain outcome must not trigger an automatic retry');

      const second = await post(server.url, validPayload());
      assert.equal(second.status, 409, 'identical resubmission must be held back');
      assert.equal(calls, 1);
    } finally {
      await server.close();
    }
  });

  test('a concurrent double submit is refused while the first send is in flight', async () => {
    let release: (o: SendOutcome) => void = () => {};
    const pending = new Promise<SendOutcome>((resolve) => (release = resolve));
    const rec = recordingSender(() => pending);
    const server = await startServer(buildApp({ env: RESEND_ENV, sender: rec.sender }));
    try {
      const firstP = post(server.url, validPayload());
      await new Promise((r) => setTimeout(r, 50));
      const second = await post(server.url, validPayload());
      assert.equal(second.status, 409);
      assert.match(String(second.json?.error), /already being sent/);
      release({ status: 'accepted', providerId: 'x' });
      const first = await firstP;
      assert.equal(first.status, 200);
      assert.equal(rec.sent.length, 1, 'only one email for a double submit');
    } finally {
      await server.close();
    }
  });

  test('identical resubmission after success is refused (duplicate guard)', async () => {
    const rec = recordingSender();
    const server = await startServer(buildApp({ env: RESEND_ENV, sender: rec.sender }));
    try {
      assert.equal((await post(server.url, validPayload())).status, 200);
      const again = await post(server.url, validPayload());
      assert.equal(again.status, 409);
      assert.equal(rec.sent.length, 1);
    } finally {
      await server.close();
    }
  });

  test('existing rate limit allows 5 submissions then returns 429', async () => {
    const rec = recordingSender({ status: 'failed', reason: 'test' });
    const server = await startServer(buildApp({ env: RESEND_ENV, sender: rec.sender }));
    try {
      for (let i = 0; i < 5; i++) {
        assert.equal((await post(server.url, validPayload())).status, 502);
      }
      const limited = await fetch(`${server.url}/api/enquiry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validPayload()),
      });
      assert.equal(limited.status, 429);
      assert.ok(Number(limited.headers.get('retry-after')) > 0);
      assert.equal(rec.sent.length, 5);
    } finally {
      await server.close();
    }
  });
});

describe('Turnstile', () => {
  test('production without Turnstile keys refuses enquiries (no bypass)', async () => {
    const rec = recordingSender();
    const server = await startServer(
      buildApp({ env: RESEND_ENV, isProduction: true, sender: rec.sender })
    );
    try {
      const r = await post(server.url, validPayload());
      assert.equal(r.status, 503);
      assert.equal(rec.sent.length, 0);
    } finally {
      await server.close();
    }
  });

  test('development without Turnstile keys skips verification with a warning', () => {
    const status = getTurnstileStatus({}, false);
    assert.equal(status.mode, 'disabled');
    assert.ok(status.warnings.length > 0);
  });

  test('partial Turnstile configuration is misconfigured and not advertised to the browser', async () => {
    const onlySite = getTurnstileStatus({ TURNSTILE_SITE_KEY: 'site' }, false);
    assert.equal(onlySite.mode, 'misconfigured');
    const onlySecret = getTurnstileStatus({ TURNSTILE_SECRET_KEY: 'secret' }, true);
    assert.equal(onlySecret.mode, 'misconfigured');

    const config = getPublicEnquiryConfig({ TURNSTILE_SITE_KEY: 'site' }, false);
    assert.equal(config.turnstileRequired, false);
    assert.equal(config.turnstileSiteKey, null);

    const rec = recordingSender();
    const server = await startServer(
      buildApp({ env: { ...RESEND_ENV, TURNSTILE_SITE_KEY: 'site' }, sender: rec.sender })
    );
    try {
      const r = await post(server.url, validPayload());
      assert.equal(r.status, 503);
      assert.equal(rec.sent.length, 0);
    } finally {
      await server.close();
    }
  });

  test('successful Turnstile verification allows the enquiry and uses the official endpoint', async () => {
    const calls: Array<{ url: string; body: string }> = [];
    const rec = recordingSender();
    const server = await startServer(
      buildApp({
        env: { ...RESEND_ENV, ...TURNSTILE_ENV },
        sender: rec.sender,
        fetchImpl: verifyFetch(true, calls),
      })
    );
    try {
      const r = await post(server.url, validPayload({ turnstileToken: 'token-ok' }));
      assert.equal(r.status, 200);
      assert.equal(calls.length, 1);
      assert.equal(calls[0].url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
      assert.match(calls[0].body, /response=token-ok/);
    } finally {
      await server.close();
    }
  });

  test('failed Turnstile verification is rejected with no email', async () => {
    const rec = recordingSender();
    const server = await startServer(
      buildApp({ env: { ...RESEND_ENV, ...TURNSTILE_ENV }, sender: rec.sender, fetchImpl: verifyFetch(false) })
    );
    try {
      const r = await post(server.url, validPayload({ turnstileToken: 'expired' }));
      assert.equal(r.status, 400);
      assert.match(String(r.json?.error), /expired/);
      assert.equal(rec.sent.length, 0);
    } finally {
      await server.close();
    }
  });

  test('missing token with Turnstile enforced is rejected', async () => {
    const rec = recordingSender();
    const server = await startServer(
      buildApp({ env: { ...RESEND_ENV, ...TURNSTILE_ENV }, sender: rec.sender, fetchImpl: verifyFetch(true) })
    );
    try {
      const r = await post(server.url, validPayload({ turnstileToken: '' }));
      assert.equal(r.status, 400);
      assert.equal(rec.sent.length, 0);
    } finally {
      await server.close();
    }
  });

  test('Turnstile service outage returns 503 and sends nothing', async () => {
    const down = (async () => {
      throw new Error('network down');
    }) as unknown as typeof fetch;
    const rec = recordingSender();
    const server = await startServer(
      buildApp({ env: { ...RESEND_ENV, ...TURNSTILE_ENV }, sender: rec.sender, fetchImpl: down })
    );
    try {
      const r = await post(server.url, validPayload({ turnstileToken: 'token' }));
      assert.equal(r.status, 503);
      assert.equal(rec.sent.length, 0);
    } finally {
      await server.close();
    }
  });

  test('public config never exposes the Turnstile secret or provider keys', () => {
    const env = {
      ...RESEND_ENV,
      ...TURNSTILE_ENV,
      GA4_MEASUREMENT_ID: 'G-TEST1234',
    };
    const config = getPublicEnquiryConfig(env, true);
    const serialised = JSON.stringify(config);
    assert.doesNotMatch(serialised, /secret-key-placeholder/);
    assert.doesNotMatch(serialised, /re_test_placeholder_key/);
    assert.equal(config.turnstileSiteKey, 'site-key-placeholder');
    assert.equal(config.turnstileRequired, true);
  });

  test('Turnstile verification helper reports rejection codes without the secret', async () => {
    const verdict = await verifyTurnstileToken(
      'token',
      '127.0.0.1',
      'secret-key-placeholder',
      verifyFetch(false)
    );
    assert.equal(verdict.ok, false);
    assert.doesNotMatch(JSON.stringify(verdict), /secret-key-placeholder/);
  });

  test('logs and responses never contain the Turnstile secret', async () => {
    const logs: string[] = [];
    const rec = recordingSender();
    const server = await startServer(
      buildApp({
        env: { ...RESEND_ENV, ...TURNSTILE_ENV },
        sender: rec.sender,
        fetchImpl: verifyFetch(false),
        logs,
      })
    );
    try {
      const r = await post(server.url, validPayload({ turnstileToken: 'x' }));
      assert.doesNotMatch(r.text, /secret-key-placeholder/);
      assert.ok(logs.every((line) => !line.includes('secret-key-placeholder')));
    } finally {
      await server.close();
    }
  });
});

describe('provider outcome classification', () => {
  const email: OutgoingEnquiryEmail = {
    subject: 's',
    text: 't',
    html: '<p>h</p>',
    idempotencyKey: 'MT-20261220-ABCDEF',
  };

  test('Resend: success is accepted with provider id', async () => {
    const sender = createResendSender({
      from: 'a@test-domain.example.org',
      to: 'b@test-domain.example.org',
      client: { emails: { send: async () => ({ data: { id: 'msg_1' }, error: null }) } },
    });
    assert.deepEqual(await sender.send(email), { status: 'accepted', providerId: 'msg_1' });
  });

  test('Resend: returned error is a definite failure', async () => {
    const sender = createResendSender({
      from: 'a@test-domain.example.org',
      to: 'b@test-domain.example.org',
      client: { emails: { send: async () => ({ data: null, error: { name: 'validation_error' } }) } },
    });
    const outcome = await sender.send(email);
    assert.equal(outcome.status, 'failed');
  });

  test('Resend: thrown network error is uncertain, not failed', async () => {
    const sender = createResendSender({
      from: 'a@test-domain.example.org',
      to: 'b@test-domain.example.org',
      client: {
        emails: {
          send: async () => {
            throw new Error('socket hang up');
          },
        },
      },
    });
    assert.equal((await sender.send(email)).status, 'uncertain');
  });

  test('SMTP: server response code is a definite failure', async () => {
    const sender = createSmtpSender({
      from: 'a@test-domain.example.org',
      to: 'b@test-domain.example.org',
      transport: {
        sendMail: async () => {
          throw Object.assign(new Error('rejected'), { responseCode: 550 });
        },
      },
    });
    assert.equal((await sender.send(email)).status, 'failed');
  });

  test('SMTP: connection reset is uncertain', async () => {
    const sender = createSmtpSender({
      from: 'a@test-domain.example.org',
      to: 'b@test-domain.example.org',
      transport: {
        sendMail: async () => {
          throw Object.assign(new Error('reset'), { code: 'ECONNRESET' });
        },
      },
    });
    assert.equal((await sender.send(email)).status, 'uncertain');
  });

  test('SMTP: accepted message is accepted', async () => {
    const sender = createSmtpSender({
      from: 'a@test-domain.example.org',
      to: 'b@test-domain.example.org',
      transport: {
        sendMail: async () => ({ accepted: ['b@test-domain.example.org'], messageId: '<m1>' }),
      },
    });
    assert.deepEqual(await sender.send(email), { status: 'accepted', providerId: '<m1>' });
  });
});

describe('email template', () => {
  const base = {
    reference: 'MT-20261220-A1B2C3',
    submittedAt: new Date('2026-12-20T10:00:00Z'),
    fullName: 'Test Person',
    companyName: 'Sample Traders',
    mobileNumber: '+91 90000 00000',
    enquiryType: 'Bulk Sugar Requirement',
  };

  test('customer data is HTML-escaped in the email body', () => {
    const email = buildEnquiryEmail({
      ...base,
      fullName: '<script>alert("x")</script>',
      companyName: 'Tom & "Jerry" <b>Traders</b>',
      message: '<img src=x onerror=alert(1)>',
    });
    assert.doesNotMatch(email.html, /<script>alert/);
    assert.doesNotMatch(email.html, /<img src=x/);
    assert.match(email.html, /&lt;script&gt;alert\(&quot;x&quot;\)&lt;\/script&gt;/);
    assert.match(email.html, /Tom &amp; &quot;Jerry&quot;/);
  });

  test('escapeHtml covers the five HTML-significant characters', () => {
    assert.equal(escapeHtml(`&<>"'`), '&amp;&lt;&gt;&quot;&#39;');
  });

  test('subject follows the agreed format and is one line', () => {
    const email = buildEnquiryEmail({ ...base, enquiryType: 'Bulk Sugar Requirement' });
    assert.equal(email.subject, 'New Business Enquiry | Mohan Traders | Bulk Sugar Requirement');
  });

  test('optional fields are omitted when the visitor did not provide them', () => {
    const email = buildEnquiryEmail(base);
    assert.doesNotMatch(email.text, /Email Address:/);
    assert.doesNotMatch(email.text, /Requirement:/);
    assert.doesNotMatch(email.text, /City\/Location:/);
    assert.match(email.text, /No additional message provided\./);
    assert.equal(email.replyTo, undefined);
  });

  test('visitor email becomes Reply-To and a mailto link', () => {
    const email = buildEnquiryEmail({ ...base, email: 'buyer@example.com' });
    assert.equal(email.replyTo, 'buyer@example.com');
    assert.match(email.html, /href="mailto:buyer@example.com"/);
  });

  test('contact links are generated only from validated phone digits', () => {
    const good = buildEnquiryEmail(base);
    assert.match(good.html, /href="tel:\+919000000000"/);
    assert.match(good.html, /href="https:\/\/wa\.me\/919000000000"/);
    const bad = buildEnquiryEmail({ ...base, mobileNumber: '12345678' });
    assert.doesNotMatch(bad.html, /wa\.me/);
  });

  test('phone normalisation accepts 10-digit and +91 forms only', () => {
    assert.equal(toWhatsAppDigits('90000 00000'), '919000000000');
    assert.equal(toWhatsAppDigits('+91 90000 00000'), '919000000000');
    assert.equal(toWhatsAppDigits('0900000000'), null);
  });

  test('reference and IST timestamps are present in both bodies', () => {
    const email = buildEnquiryEmail(base);
    assert.match(email.text, /Enquiry Reference: MT-20261220-A1B2C3/);
    assert.match(email.html, /MT-20261220-A1B2C3/);
    assert.match(email.text, /Submission Time \(IST\):/);
  });
});
