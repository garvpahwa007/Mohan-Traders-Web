import nodemailer from 'nodemailer';
import { Resend } from 'resend';

import { BUSINESS } from '../shared/business.ts';

export type Env = Record<string, string | undefined>;

/** Default recipient for enquiry emails: the public business email. Override with the server env setting. */
export const DEFAULT_ENQUIRY_RECIPIENT = BUSINESS.contact.email;

// Upper bound for one provider call. Keeps the customer's request from hanging.
export const EMAIL_SEND_TIMEOUT_MS = 15_000;

export interface OutgoingEnquiryEmail {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
  /** Unique per enquiry. Lets the provider de-duplicate if the same request is sent twice. */
  idempotencyKey: string;
}

/**
 * accepted: the provider accepted the message for delivery. This is NOT confirmed inbox delivery.
 * failed: the provider or server rejected the message. Nothing was sent, so a retry is safe.
 * uncertain: timeout or lost connection. The message may or may not have been sent.
 */
export type SendOutcome =
  | { status: 'accepted'; providerId: string | null }
  | { status: 'failed'; reason: string }
  | { status: 'uncertain'; reason: string };

export interface EmailSender {
  readonly provider: 'resend' | 'smtp';
  send(email: OutgoingEnquiryEmail): Promise<SendOutcome>;
}

export interface EmailConfigStatus {
  provider: 'resend' | 'smtp' | null;
  recipient: string | null;
  sender: string | null;
  /** Problems that stop enquiry emails from being sent. Names only, never values. */
  errors: string[];
  /** Non-blocking problems worth fixing. */
  warnings: string[];
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmailAddress(value: string): boolean {
  return value.length <= 254 && EMAIL_PATTERN.test(value);
}

/** Accepts "Name <address@domain>" or a bare address. Returns the bare address or null. */
export function extractEmailAddress(value: string): string | null {
  const trimmed = value.trim();
  const match = /<([^<>]+)>$/.exec(trimmed);
  const address = (match ? match[1] : trimmed).trim();
  return isValidEmailAddress(address) ? address : null;
}

function clean(value: string | undefined): string {
  return value?.trim() || '';
}

export function getEmailConfigStatus(env: Env): EmailConfigStatus {
  const errors: string[] = [];
  const warnings: string[] = [];

  const recipientRaw = clean(env.ENQUIRY_RECIPIENT_EMAIL) || DEFAULT_ENQUIRY_RECIPIENT;
  const recipient = extractEmailAddress(recipientRaw);
  if (!recipient) {
    errors.push('ENQUIRY_RECIPIENT_EMAIL is not a valid email address.');
  }

  const fromRaw = clean(env.ENQUIRY_FROM_EMAIL);
  const fromAddress = fromRaw ? extractEmailAddress(fromRaw) : null;

  const resendKey = clean(env.RESEND_API_KEY);
  const smtpHost = clean(env.SMTP_HOST);
  const smtpUser = clean(env.SMTP_USER);
  const smtpPass = clean(env.SMTP_PASS);
  const smtpComplete = Boolean(smtpHost && smtpUser && smtpPass);
  const smtpPartial = Boolean((smtpHost || smtpUser || smtpPass) && !smtpComplete);

  let provider: EmailConfigStatus['provider'] = null;
  let sender: string | null = null;

  if (resendKey) {
    provider = 'resend';
    if (!fromRaw) {
      errors.push(
        'ENQUIRY_FROM_EMAIL is required when RESEND_API_KEY is set. Use an address on a domain verified in Resend.'
      );
    } else if (!fromAddress || fromAddress.toLowerCase().endsWith('.example')) {
      errors.push(
        'ENQUIRY_FROM_EMAIL must be a valid address on a verified sending domain.'
      );
    } else {
      sender = fromAddress;
    }
    if (smtpComplete || smtpPartial) {
      warnings.push('Both Resend and SMTP are set. Resend is used; SMTP is ignored.');
    }
  } else if (smtpComplete) {
    provider = 'smtp';
    if (fromRaw && !fromAddress) {
      errors.push('ENQUIRY_FROM_EMAIL is not a valid email address.');
    } else {
      sender = fromAddress ?? extractEmailAddress(smtpUser);
      if (!sender) {
        errors.push('SMTP_USER must be an email address when ENQUIRY_FROM_EMAIL is not set.');
      }
    }
  } else {
    errors.push(
      'No email provider configured. Set RESEND_API_KEY with ENQUIRY_FROM_EMAIL, or set SMTP_HOST, SMTP_USER and SMTP_PASS.'
    );
    if (smtpPartial) {
      warnings.push('SMTP is partly configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS together.');
    }
  }

  return {
    provider,
    recipient,
    sender,
    errors,
    warnings,
  };
}

export const TIMED_OUT = Symbol('timed-out');

/** Resolves with TIMED_OUT if the work does not settle in time. Late rejections are still handled. */
export async function raceWithTimeout<T>(
  work: Promise<T>,
  timeoutMs: number
): Promise<T | typeof TIMED_OUT> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<typeof TIMED_OUT>((resolve) => {
    timer = setTimeout(() => resolve(TIMED_OUT), timeoutMs);
  });
  try {
    return await Promise.race([work, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

// Minimal shape of the Resend client that this module uses. Lets tests inject a fake.
interface ResendLike {
  emails: {
    send: (
      payload: Record<string, unknown>,
      options?: { idempotencyKey?: string }
    ) => Promise<{
      data: { id: string } | null;
      error: { name?: string } | null;
    }>;
  };
}

export function createResendSender(options: {
  apiKey?: string;
  from: string;
  to: string;
  timeoutMs?: number;
  client?: ResendLike;
}): EmailSender {
  const timeoutMs = options.timeoutMs ?? EMAIL_SEND_TIMEOUT_MS;
  const client =
    options.client ?? (new Resend(options.apiKey ?? '') as unknown as ResendLike);

  return {
    provider: 'resend',
    async send(email) {
      const payload: Record<string, unknown> = {
        from: options.from,
        to: [options.to],
        subject: email.subject,
        text: email.text,
        html: email.html,
      };
      if (email.replyTo) payload.replyTo = email.replyTo;

      let result: Awaited<ReturnType<ResendLike['emails']['send']>> | typeof TIMED_OUT;
      try {
        result = await raceWithTimeout(
          client.emails.send(payload, { idempotencyKey: email.idempotencyKey }),
          timeoutMs
        );
      } catch (err) {
        // The request may have reached Resend before the failure, so treat it as uncertain.
        const name = err instanceof Error ? err.name : 'unknown';
        return { status: 'uncertain', reason: `Resend request failed (${name}).` };
      }

      if (result === TIMED_OUT) {
        return {
          status: 'uncertain',
          reason: `No response from Resend within ${timeoutMs} ms.`,
        };
      }
      if (result.error) {
        return {
          status: 'failed',
          reason: `Resend rejected the email (${result.error.name ?? 'error'}).`,
        };
      }
      if (!result.data?.id) {
        return { status: 'uncertain', reason: 'Resend returned no message id.' };
      }
      return { status: 'accepted', providerId: result.data.id };
    },
  };
}

// Minimal shape of the nodemailer transport that this module uses. Lets tests inject a fake.
interface SmtpTransportLike {
  sendMail: (message: Record<string, unknown>) => Promise<{ accepted: unknown[]; messageId?: string }>;
}

const SMTP_DEFINITE_FAILURE_CODES = new Set(['ECONNREFUSED', 'ENOTFOUND', 'EAUTH', 'EDNS']);

export function createSmtpSender(options: {
  host?: string;
  port?: number;
  secure?: boolean;
  user?: string;
  pass?: string;
  from: string;
  to: string;
  timeoutMs?: number;
  transport?: SmtpTransportLike;
}): EmailSender {
  const timeoutMs = options.timeoutMs ?? EMAIL_SEND_TIMEOUT_MS;
  const transport: SmtpTransportLike =
    options.transport ??
    (nodemailer.createTransport({
      host: options.host,
      port: options.port,
      secure: options.secure,
      auth: { user: options.user, pass: options.pass },
      connectionTimeout: timeoutMs,
      greetingTimeout: timeoutMs,
      socketTimeout: timeoutMs,
    }) as unknown as SmtpTransportLike);

  return {
    provider: 'smtp',
    async send(email) {
      const message: Record<string, unknown> = {
        from: options.from,
        to: options.to,
        subject: email.subject,
        text: email.text,
        html: email.html,
      };
      if (email.replyTo) message.replyTo = email.replyTo;

      let info: Awaited<ReturnType<SmtpTransportLike['sendMail']>> | typeof TIMED_OUT;
      try {
        info = await raceWithTimeout(transport.sendMail(message), timeoutMs);
      } catch (err) {
        const e = err as { code?: string; responseCode?: number };
        // The server answered with an SMTP error code, so it did not accept the message.
        if (typeof e.responseCode === 'number') {
          return {
            status: 'failed',
            reason: `SMTP server rejected the message (${e.responseCode}).`,
          };
        }
        if (e.code && SMTP_DEFINITE_FAILURE_CODES.has(e.code)) {
          return { status: 'failed', reason: `SMTP connection failed (${e.code}).` };
        }
        return {
          status: 'uncertain',
          reason: `SMTP delivery could not be confirmed (${e.code ?? 'error'}).`,
        };
      }

      if (info === TIMED_OUT) {
        return {
          status: 'uncertain',
          reason: `No response from SMTP server within ${timeoutMs} ms.`,
        };
      }
      if (info.accepted.length === 0) {
        return { status: 'failed', reason: 'SMTP server accepted no recipients.' };
      }
      return { status: 'accepted', providerId: info.messageId ?? null };
    },
  };
}

/** Builds the sender from configuration. Returns null when enquiry email cannot be sent. */
export function createEmailSender(env: Env): EmailSender | null {
  const status = getEmailConfigStatus(env);
  if (status.errors.length > 0 || !status.provider || !status.sender || !status.recipient) {
    return null;
  }

  if (status.provider === 'resend') {
    return createResendSender({
      apiKey: clean(env.RESEND_API_KEY),
      from: status.sender,
      to: status.recipient,
    });
  }

  return createSmtpSender({
    host: clean(env.SMTP_HOST),
    port: Number(env.SMTP_PORT || 465),
    secure: env.SMTP_SECURE !== 'false',
    user: clean(env.SMTP_USER),
    pass: clean(env.SMTP_PASS),
    from: status.sender,
    to: status.recipient,
  });
}
