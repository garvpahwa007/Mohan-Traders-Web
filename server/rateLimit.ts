interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const ipStore = new Map<string, RateLimitEntry>();
const duplicateStore = new Map<string, number>();

/**
 * In-memory sliding window rate limiter for single-instance containers.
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
 * Checks whether an identical enquiry fingerprint was already delivered recently.
 */
export function hasDuplicateSubmission(
  fingerprint: string
): { duplicate: boolean; retryAfterSeconds: number } {
  const now = Date.now();

  if (duplicateStore.size > 1000) {
    for (const [key, expiresAt] of duplicateStore.entries()) {
      if (expiresAt <= now) {
        duplicateStore.delete(key);
      }
    }
  }

  const expiresAt = duplicateStore.get(fingerprint);
  if (!expiresAt || expiresAt <= now) {
    if (expiresAt) duplicateStore.delete(fingerprint);
    return { duplicate: false, retryAfterSeconds: 0 };
  }

  return {
    duplicate: true,
    retryAfterSeconds: Math.ceil((expiresAt - now) / 1000),
  };
}

/**
 * Records a successfully delivered enquiry fingerprint for duplicate suppression.
 */
export function recordSubmissionFingerprint(
  fingerprint: string,
  windowMs = 90 * 1000
): void {
  duplicateStore.set(fingerprint, Date.now() + windowMs);
}
