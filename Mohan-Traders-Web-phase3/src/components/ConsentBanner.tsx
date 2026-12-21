import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  configureAnalyticsMeasurementId,
  getStoredConsent,
  setAnalyticsConsent,
  subscribeConsentChanges,
  type AnalyticsConsentState,
} from '@/lib/analytics';
import { usePublicEnquiryConfig } from './TurnstileWidget';

/**
 * Subtle, non-intrusive analytics consent bar displayed ONLY when GA4 is
 * configured via GA4_MEASUREMENT_ID and the visitor has not yet decided.
 */
export function ConsentBanner() {
  const { ga4MeasurementId, loaded } = usePublicEnquiryConfig();
  const [consent, setConsent] = useState<AnalyticsConsentState>(() =>
    getStoredConsent()
  );

  useEffect(() => {
    if (loaded) {
      configureAnalyticsMeasurementId(ga4MeasurementId);
    }
  }, [ga4MeasurementId, loaded]);

  useEffect(() => {
    return subscribeConsentChanges((nextState) => setConsent(nextState));
  }, []);

  if (!loaded || !ga4MeasurementId || consent !== 'unset') {
    return null;
  }

  return (
    <aside
      aria-label="Analytics consent"
      className="fixed bottom-[calc(3.5rem+env(safe-area-inset-bottom))] md:bottom-4 left-4 right-4 md:right-auto md:max-w-md z-40 bg-white border border-border rounded-[4px] shadow-lg p-4 sm:p-5"
    >
      <p className="text-[13.5px] text-charcoal leading-relaxed">
        We use optional privacy-safe analytics to measure website traffic. No
        personal enquiry details are ever shared with analytics.{' '}
        <Link
          to="/privacy-policy"
          className="text-forest font-semibold underline hover:text-forest-dark"
        >
          Privacy Policy
        </Link>
      </p>
      <div className="mt-3.5 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setAnalyticsConsent('granted')}
          className="btn-motion min-h-[40px] px-4 py-2 rounded-[3px] bg-forest text-white text-xs font-semibold hover:bg-forest-dark"
        >
          Accept Analytics
        </button>
        <button
          type="button"
          onClick={() => setAnalyticsConsent('denied')}
          className="btn-motion min-h-[40px] px-4 py-2 rounded-[3px] border border-input-border bg-white text-charcoal text-xs font-semibold hover:bg-ivory"
        >
          Decline
        </button>
      </div>
    </aside>
  );
}
