import type { Env } from './emailProvider.ts';

export const TURNSTILE_VERIFY_URL =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const TURNSTILE_TIMEOUT_MS = 8000;

export interface TurnstileStatus {
  /**
   * enforced: both keys set, every enquiry must pass verification.
   * disabled: no keys, allowed in development only (verification skipped).
   * misconfigured: keys missing in production, or only one key set. Enquiries are refused.
   */
  mode: 'enforced' | 'disabled' | 'misconfigured';
  siteKey: string | null;
  secret: string | null;
  errors: string[];
  warnings: string[];
}

export function getTurnstileStatus(env: Env, isProduction: boolean): TurnstileStatus {
  const siteKey =
    (env.TURNSTILE_SITE_KEY || env.VITE_TURNSTILE_SITE_KEY || '').trim() || null;
  const secret = (env.TURNSTILE_SECRET_KEY || '').trim() || null;

  if (siteKey && secret) {
    return { mode: 'enforced', siteKey, secret, errors: [], warnings: [] };
  }

  if (!siteKey && !secret) {
    if (isProduction) {
      return {
        mode: 'misconfigured',
        siteKey: null,
        secret: null,
        errors: [
          'Turnstile is not configured. Set TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY. Enquiries are refused until both are set.',
        ],
        warnings: [],
      };
    }
    return {
      mode: 'disabled',
      siteKey: null,
      secret: null,
      errors: [],
      warnings: [
        'Turnstile is not configured. Spam verification is skipped in development. Set both keys to test it.',
      ],
    };
  }

  const missing = siteKey ? 'TURNSTILE_SECRET_KEY' : 'TURNSTILE_SITE_KEY';
  return {
    mode: 'misconfigured',
    siteKey,
    secret,
    errors: [
      `Turnstile is partly configured: ${missing} is missing. Set both keys. Enquiries are refused until then.`,
    ],
    warnings: [],
  };
}

export type TurnstileVerdict =
  | { ok: true }
  | { ok: false; code: 'missing' | 'rejected' | 'unavailable'; message: string; errorCodes?: string[] };

/**
 * Verifies a token with Cloudflare's official siteverify endpoint.
 * The secret is only sent server-side and is never logged.
 */
export async function verifyTurnstileToken(
  token: string,
  remoteIp: string,
  secret: string,
  fetchImpl: typeof fetch = fetch
): Promise<TurnstileVerdict> {
  if (!token) {
    return {
      ok: false,
      code: 'missing',
      message: 'Please complete the security verification check before submitting.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TURNSTILE_TIMEOUT_MS);

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (remoteIp && remoteIp !== 'unknown') body.set('remoteip', remoteIp);

    const response = await fetchImpl(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        code: 'unavailable',
        message:
          'Security verification service could not be reached. Please try again in a moment.',
      };
    }

    const result = (await response.json()) as {
      success?: boolean;
      'error-codes'?: string[];
    };
    if (!result.success) {
      return {
        ok: false,
        code: 'rejected',
        message: 'Security verification failed or expired. Please try again.',
        errorCodes: Array.isArray(result['error-codes']) ? result['error-codes'] : [],
      };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      code: 'unavailable',
      message: 'Security verification timed out. Please try again.',
    };
  } finally {
    clearTimeout(timer);
  }
}
