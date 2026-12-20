/**
 * Privacy-respecting Google Analytics 4 helper with Google Consent Mode v2.
 * Never loads gtag/js or emits events unless the visitor grants consent and
 * never transmits personal information (names, emails, phones, companies, messages).
 */

export type AnalyticsConsentState = 'granted' | 'denied' | 'unset';

export type TrackedEventName =
  | 'whatsapp_click'
  | 'phone_click'
  | 'email_click'
  | 'bulk_rate_enquiry'
  | 'business_enquiry_submit'
  | 'supplier_enquiry'
  | 'get_directions_click';

const CONSENT_STORAGE_KEY = 'mt_analytics_consent';
const CONSENT_EVENT_NAME = 'mt:analytics-consent-changed';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let loadedMeasurementId: string | null = null;
let configuredMeasurementId: string | null = null;

function isValidMeasurementId(id: string | null | undefined): id is string {
  return Boolean(id && /^G-[A-Z0-9]{4,16}$/i.test(id.trim()));
}

export function getStoredConsent(): AnalyticsConsentState {
  if (typeof window === 'undefined') return 'unset';
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (value === 'granted' || value === 'denied') return value;
    return 'unset';
  } catch {
    return 'unset';
  }
}

function ensureGtagStub(): void {
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }
}

export function configureAnalyticsMeasurementId(id: string | null | undefined): void {
  if (!isValidMeasurementId(id)) {
    configuredMeasurementId = null;
    return;
  }
  configuredMeasurementId = id.trim().toUpperCase();
  if (getStoredConsent() === 'granted') {
    loadGa4Script(configuredMeasurementId);
  }
}

function loadGa4Script(measurementId: string): void {
  if (typeof window === 'undefined') return;
  if (loadedMeasurementId === measurementId) return;

  ensureGtagStub();
  window.gtag?.('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });
  window.gtag?.('consent', 'update', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  window.gtag?.('js', new Date());
  window.gtag?.('config', measurementId, {
    send_page_view: true,
    anonymize_ip: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  if (!document.querySelector('script[data-ga4-loader="true"]')) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
      measurementId
    )}`;
    script.dataset.ga4Loader = 'true';
    document.head.appendChild(script);
  }

  loadedMeasurementId = measurementId;
}

export function setAnalyticsConsent(state: 'granted' | 'denied'): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, state);
  } catch {
    // Ignore storage errors (private browsing, etc.)
  }

  if (state === 'granted' && configuredMeasurementId) {
    loadGa4Script(configuredMeasurementId);
  } else if (state === 'denied' && window.gtag) {
    window.gtag('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  }

  window.dispatchEvent(new CustomEvent(CONSENT_EVENT_NAME, { detail: state }));
}

export function openConsentPreferences(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(CONSENT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT_NAME, { detail: 'unset' }));
}

export function subscribeConsentChanges(
  listener: (state: AnalyticsConsentState) => void
): () => void {
  const handler = (event: Event) => {
    const custom = event as CustomEvent<AnalyticsConsentState>;
    listener(custom.detail ?? getStoredConsent());
  };
  window.addEventListener(CONSENT_EVENT_NAME, handler);
  return () => window.removeEventListener(CONSENT_EVENT_NAME, handler);
}

/**
 * Tracks a strictly non-PII GA4 event only when measurement ID is set and
 * visitor has explicitly granted analytics consent.
 */
export function trackEvent(
  eventName: TrackedEventName,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined') return;
  if (!configuredMeasurementId) return;
  if (getStoredConsent() !== 'granted') return;
  if (!window.gtag) return;

  window.gtag('event', eventName, params ?? {});
}

export function trackPageView(path: string, title?: string): void {
  if (typeof window === 'undefined') return;
  if (!configuredMeasurementId) return;
  if (getStoredConsent() !== 'granted') return;
  if (!window.gtag) return;

  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title ?? document.title,
  });
}
