/**
 * Shared request logic for the two enquiry forms (contact page and modal).
 *
 * It only sends the request and reads the response. Each form keeps its own
 * state, Turnstile handling, analytics and navigation, and passes in its own
 * customer-facing fallback wording so the messages a visitor sees do not change.
 */
import type { EnquiryFormValues } from '@shared/enquiry';

export interface EnquirySubmitMessages {
  /** Shown when the server rejects the request without a usable message. */
  fallbackMessage: string;
  /** Shown when the request never reaches the server (offline, timeout). */
  networkMessage: string;
}

export type EnquirySubmitOutcome = { ok: true } | { ok: false; message: string };

interface ServerErrorPayload {
  error?: string;
}

export async function postEnquiry(
  values: EnquiryFormValues,
  turnstileToken: string,
  messages: EnquirySubmitMessages
): Promise<EnquirySubmitOutcome> {
  let response: Response;
  try {
    response = await fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, turnstileToken }),
    });
  } catch {
    return { ok: false, message: messages.networkMessage };
  }

  if (!response.ok) {
    const payload = (await response
      .json()
      .catch(() => ({}))) as ServerErrorPayload;
    return { ok: false, message: payload.error || messages.fallbackMessage };
  }

  return { ok: true };
}
