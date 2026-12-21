import crypto from 'node:crypto';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { z } from 'zod';
import {
  checkRateLimit,
  markSubmissionAccepted,
  markSubmissionUnconfirmed,
  releaseSubmission,
  reserveSubmission,
} from './rateLimit.ts';
import {
  createEmailSender,
  getEmailConfigStatus,
  type EmailSender,
  type Env,
} from './emailProvider.ts';
import { getTurnstileStatus, verifyTurnstileToken } from './turnstile.ts';
import { buildEnquiryEmail, generateEnquiryReference } from './enquiryEmail.ts';

export const ENQUIRY_TYPES = [
  'Wholesale Sugar Purchase',
  'Bulk Sugar Requirement',
  'Industrial Sugar Supply',
  'Institutional Procurement',
  'Sugar Mill / Supplier Enquiry',
  'Other Business Enquiry',
] as const;

export const enquirySchema = z.object({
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
  turnstileToken: z.string().trim().max(4096).optional().or(z.literal('')),
});

export type EnquiryData = z.infer<typeof enquirySchema>;

// Generic wording for spam-protection rejections. It must not reveal which check failed.
const GENERIC_REJECTION =
  'We could not process this enquiry. Please check the form and try again, or call +91 9050150350.';
const CONTACT_FALLBACK = 'Please call +91 9050150350 or message us on WhatsApp.';
const NOT_CONFIGURED =
  'Online enquiry submission is temporarily unavailable. Please contact us directly on +91 9050150350, WhatsApp, or mohantraderskarnal@gmail.com.';

export interface EnquiryLogger {
  info(message: string): void;
  warn(message: string): void;
  error(message: string): void;
}

export interface EnquiryOptions {
  env: Env;
  isProduction: boolean;
  /** Omit to build the sender from env. Pass null to force "not configured" (tests). */
  sender?: EmailSender | null;
  fetchImpl?: typeof fetch;
  logger?: EnquiryLogger;
  now?: () => Date;
}

export function buildSubmissionFingerprint(clientIp: string, data: EnquiryData): string {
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

/** Values that the public /api/config endpoint may expose. Never includes secrets. */
export function getPublicEnquiryConfig(env: Env, isProduction: boolean) {
  const turnstile = getTurnstileStatus(env, isProduction);
  const email = getEmailConfigStatus(env);
  return {
    turnstileSiteKey: turnstile.mode === 'enforced' ? turnstile.siteKey : null,
    turnstileRequired: turnstile.mode === 'enforced',
    emailConfigured: email.errors.length === 0,
  };
}

function logDiagnostics(env: Env, isProduction: boolean, logger: EnquiryLogger): void {
  const email = getEmailConfigStatus(env);
  const turnstile = getTurnstileStatus(env, isProduction);
  for (const message of [...email.errors, ...turnstile.errors]) {
    logger.error(`[Enquiry config] ${message}`);
  }
  for (const message of [...email.warnings, ...turnstile.warnings]) {
    logger.warn(`[Enquiry config] ${message}`);
  }
  if (email.errors.length === 0 && email.provider) {
    logger.info(`[Enquiry config] Email provider: ${email.provider}.`);
  }
}

/** Creates the POST /api/enquiry handler. Logs configuration diagnostics once at creation. */
export function createEnquiryHandler(options: EnquiryOptions): RequestHandler {
  const logger: EnquiryLogger = options.logger ?? console;
  const sender =
    options.sender !== undefined ? options.sender : createEmailSender(options.env);
  const turnstile = getTurnstileStatus(options.env, options.isProduction);
  const fetchImpl = options.fetchImpl ?? fetch;
  const now = options.now ?? (() => new Date());

  logDiagnostics(options.env, options.isProduction, logger);

  return async (req: Request, res: Response) => {
    let reservedFingerprint: string | null = null;
    try {
      const clientIp = req.ip || 'unknown';

      const rate = checkRateLimit(clientIp, 5, 10 * 60 * 1000);
      if (!rate.allowed) {
        res.setHeader('Retry-After', String(rate.retryAfterSeconds));
        res.status(429).json({
          error:
            'Too many enquiry submissions from this network. Please wait a few minutes or call +91 9050150350.',
        });
        return;
      }

      const body =
        req.body && typeof req.body === 'object' && !Array.isArray(req.body)
          ? (req.body as Record<string, unknown>)
          : {};

      // Honeypot: real visitors never fill this hidden field. Reject without details or email.
      if (typeof body.websiteUrl === 'string' && body.websiteUrl.trim().length > 0) {
        logger.info('[Enquiry] Rejected by honeypot.');
        res.status(400).json({ error: GENERIC_REJECTION });
        return;
      }

      const parsed = enquirySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Please review the highlighted fields and try again.',
          fieldErrors: parsed.error.flatten().fieldErrors,
        });
        return;
      }
      const data = parsed.data;

      if (!sender) {
        logger.error('[Enquiry] Rejected: email delivery is not configured. See [Enquiry config] lines above.');
        res.status(503).json({ error: NOT_CONFIGURED });
        return;
      }

      if (turnstile.mode === 'misconfigured') {
        logger.error('[Enquiry] Rejected: Turnstile is not fully configured.');
        res.status(503).json({ error: NOT_CONFIGURED });
        return;
      }

      if (turnstile.mode === 'enforced' && turnstile.secret) {
        const verdict = await verifyTurnstileToken(
          data.turnstileToken || '',
          clientIp,
          turnstile.secret,
          fetchImpl
        );
        if (!verdict.ok) {
          if (verdict.code === 'unavailable') {
            logger.error('[Enquiry] Turnstile verification service unavailable.');
            res.status(503).json({ error: verdict.message });
          } else {
            logger.info(
              `[Enquiry] Turnstile ${verdict.code}${verdict.errorCodes?.length ? ` (${verdict.errorCodes.join(', ')})` : ''}.`
            );
            res.status(400).json({ error: verdict.message });
          }
          return;
        }
      }

      const fingerprint = buildSubmissionFingerprint(clientIp, data);
      const reservation = reserveSubmission(fingerprint);
      if (!reservation.ok) {
        res.setHeader('Retry-After', String(reservation.retryAfterSeconds));
        const message =
          reservation.status === 'in-flight'
            ? 'This enquiry is already being sent. Please wait a moment.'
            : reservation.status === 'accepted'
              ? 'This exact enquiry was already submitted a moment ago. Our trading desk will respond shortly, or call +91 9050150350 for urgent requirements.'
              : `We could not confirm that an earlier enquiry with these details was delivered. ${CONTACT_FALLBACK} Please check before sending it again.`;
        res.status(409).json({ error: message });
        return;
      }
      reservedFingerprint = fingerprint;

      const reference = generateEnquiryReference(now());
      const email = buildEnquiryEmail({
        reference,
        submittedAt: now(),
        fullName: data.fullName,
        companyName: data.companyName,
        mobileNumber: data.mobileNumber,
        email: data.email || undefined,
        enquiryType: data.enquiryType,
        quantityMt: data.quantityMt || undefined,
        deliveryLocation: data.deliveryLocation || undefined,
        message: data.message || undefined,
      });

      const outcome = await sender.send({
        subject: email.subject,
        text: email.text,
        html: email.html,
        replyTo: email.replyTo,
        idempotencyKey: reference,
      });

      if (outcome.status === 'accepted') {
        markSubmissionAccepted(fingerprint);
        reservedFingerprint = null;
        logger.info(
          `[Enquiry] Accepted by ${sender.provider} ref=${reference} provider_id=${outcome.providerId ?? 'none'}. Inbox delivery is not confirmed.`
        );
        res.status(200).json({ success: true, reference });
        return;
      }

      if (outcome.status === 'failed') {
        releaseSubmission(fingerprint);
        reservedFingerprint = null;
        logger.error(`[Enquiry] Not sent ref=${reference}: ${outcome.reason}`);
        res.status(502).json({
          error: `Unable to deliver your enquiry email right now. ${CONTACT_FALLBACK}`,
        });
        return;
      }

      // Uncertain: the message may have been sent. Do not retry automatically.
      markSubmissionUnconfirmed(fingerprint);
      reservedFingerprint = null;
      logger.error(`[Enquiry] Delivery unconfirmed ref=${reference}: ${outcome.reason}`);
      res.status(502).json({
        code: 'delivery_unconfirmed',
        error: `We could not confirm that your enquiry was delivered. ${CONTACT_FALLBACK} Please check before sending it again.`,
      });
    } catch (err) {
      if (reservedFingerprint) releaseSubmission(reservedFingerprint);
      const name = err instanceof Error ? err.name : 'unknown';
      logger.error(`[Enquiry] Unexpected error (${name}).`);
      if (!res.headersSent) {
        res.status(500).json({
          error:
            'An unexpected error occurred while sending your enquiry. Please try again or reach us on +91 9050150350.',
        });
      }
    }
  };
}

/**
 * Error handler for /api routes. Turns body-parser failures (malformed JSON, oversized
 * bodies) into JSON responses. Mount it after the API routes.
 */
export function jsonErrorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.path.startsWith('/api/') || res.headersSent) {
    next(err);
    return;
  }

  const e = err as { type?: string; status?: number; message?: string };
  if (e.type === 'entity.parse.failed') {
    res.status(400).json({
      error: 'The request could not be read. Please refresh the page and try again.',
    });
    return;
  }
  if (e.type === 'entity.too.large') {
    res.status(413).json({
      error: 'The enquiry is too large. Please shorten the message and try again.',
    });
    return;
  }

  const status = typeof e.status === 'number' && e.status >= 400 && e.status < 500 ? e.status : 500;
  if (status === 500) {
    console.error('[API] Unexpected error.', e.message ?? '');
    res.status(500).json({
      error: 'Unexpected server error. Please try again or call +91 9050150350.',
    });
    return;
  }
  res.status(status).json({ error: 'The request could not be processed. Please try again.' });
}
