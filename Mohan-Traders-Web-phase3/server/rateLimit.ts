interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const ipStore = new Map<string, RateLimitEntry>();

/**
 * In-memory sliding window rate limiter for single-instance containers.
 * Limits reset on restart and are not shared between instances.
 */
export function checkRateLimit(
  identifier: string,
  maxRequests = 5,
  windowMs = 10 * 60 * 1000
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const existing = ipStore.get(identifier);

  if (ipStore.size > 1000) {
    for (const [key, entry] of ipStore.entries()) {
      if (entry.resetAt <= now) {
        ipStore.delete(key);
      }
    }
  }

  if (!existing || existing.resetAt <= now) {
    ipStore.set(identifier, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Duplicate-submission guard. Each fingerprint moves through these states:
 * - in-flight: a send is running. Parallel repeats (double-click) are refused.
 * - accepted: the provider accepted it. Identical repeats are refused for a short window.
 * - unconfirmed: delivery could not be confirmed. Identical repeats are refused for longer,
 *   so the customer checks by phone or WhatsApp instead of creating a second email.
 * A definite failure releases the fingerprint so the customer can retry at once.
 * Only fingerprints (SHA-256 hashes) are stored, never the submitted details.
 */
export type SubmissionStatus = 'in-flight' | 'accepted' | 'unconfirmed';

interface SubmissionEntry {
  status: SubmissionStatus;
  expiresAt: number;
}

const submissionStore = new Map<string, SubmissionEntry>();

export const IN_FLIGHT_WINDOW_MS = 60 * 1000;
export const ACCEPTED_WINDOW_MS = 90 * 1000;
export const UNCONFIRMED_WINDOW_MS = 10 * 60 * 1000;

function pruneSubmissions(now: number): void {
  if (submissionStore.size <= 1000) return;
  for (const [key, entry] of submissionStore.entries()) {
    if (entry.expiresAt <= now) {
      submissionStore.delete(key);
    }
  }
}

export function reserveSubmission(
  fingerprint: string,
  now = Date.now()
):
  | { ok: true }
  | { ok: false; status: SubmissionStatus; retryAfterSeconds: number } {
  pruneSubmissions(now);
  const entry = submissionStore.get(fingerprint);
  if (!entry || entry.expiresAt <= now) {
    submissionStore.set(fingerprint, {
      status: 'in-flight',
      expiresAt: now + IN_FLIGHT_WINDOW_MS,
    });
    return { ok: true };
  }
  return {
    ok: false,
    status: entry.status,
    retryAfterSeconds: Math.ceil((entry.expiresAt - now) / 1000),
  };
}

export function markSubmissionAccepted(fingerprint: string, now = Date.now()): void {
  submissionStore.set(fingerprint, {
    status: 'accepted',
    expiresAt: now + ACCEPTED_WINDOW_MS,
  });
}

export function markSubmissionUnconfirmed(fingerprint: string, now = Date.now()): void {
  submissionStore.set(fingerprint, {
    status: 'unconfirmed',
    expiresAt: now + UNCONFIRMED_WINDOW_MS,
  });
}

export function releaseSubmission(fingerprint: string): void {
  submissionStore.delete(fingerprint);
}

/** Test helper: clears all state. Not used by the server. */
export function resetRateLimitStateForTests(): void {
  ipStore.clear();
  submissionStore.clear();
}
