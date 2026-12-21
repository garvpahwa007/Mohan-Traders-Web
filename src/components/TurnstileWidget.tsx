import { useEffect, useRef, useState } from 'react';
import { BUSINESS } from '@shared/business';

interface PublicConfig {
  turnstileSiteKey: string | null;
  turnstileRequired: boolean;
  emailConfigured: boolean;
  siteUrl: string | null;
  ga4MeasurementId: string | null;
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          callback?: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

let cachedConfigPromise: Promise<PublicConfig> | null = null;
let turnstileScriptPromise: Promise<void> | null = null;

function fetchPublicConfig(): Promise<PublicConfig> {
  if (!cachedConfigPromise) {
    cachedConfigPromise = fetch('/api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => ({
        turnstileSiteKey:
          typeof data?.turnstileSiteKey === 'string' && data.turnstileSiteKey.trim()
            ? data.turnstileSiteKey.trim()
            : null,
        turnstileRequired: Boolean(data?.turnstileRequired),
        emailConfigured: Boolean(data?.emailConfigured),
        siteUrl:
          typeof data?.siteUrl === 'string' && data.siteUrl.trim()
            ? data.siteUrl.trim()
            : null,
        ga4MeasurementId:
          typeof data?.ga4MeasurementId === 'string' && data.ga4MeasurementId.trim()
            ? data.ga4MeasurementId.trim()
            : null,
      }))
      .catch(() => ({
        turnstileSiteKey: null,
        turnstileRequired: false,
        emailConfigured: false,
        siteUrl: null,
        ga4MeasurementId: null,
      }));
  }
  return cachedConfigPromise;
}

function loadTurnstileScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.turnstile) return Promise.resolve();
  if (!turnstileScriptPromise) {
    turnstileScriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[data-cf-turnstile="true"]'
      );
      if (existing) {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('Turnstile failed')), {
          once: true,
        });
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.dataset.cfTurnstile = 'true';
      script.onload = () => resolve();
      script.onerror = () => {
        turnstileScriptPromise = null;
        reject(new Error('Unable to load security verification widget.'));
      };
      document.head.appendChild(script);
    });
  }
  return turnstileScriptPromise;
}

export function usePublicEnquiryConfig() {
  const [config, setConfig] = useState<PublicConfig>({
    turnstileSiteKey: null,
    turnstileRequired: false,
    emailConfigured: true,
    siteUrl: null,
    ga4MeasurementId: null,
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchPublicConfig().then((cfg) => {
      if (!cancelled) {
        setConfig(cfg);
        setLoaded(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { ...config, loaded };
}

interface TurnstileWidgetProps {
  siteKey: string | null;
  resetSignal: number;
  onTokenChange: (token: string) => void;
}

export function TurnstileWidget({
  siteKey,
  resetSignal,
  onTokenChange,
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!siteKey) return;
    let active = true;

    loadTurnstileScript()
      .then(() => {
        if (!active || !containerRef.current || !window.turnstile) return;
        if (widgetIdRef.current) {
          window.turnstile.remove(widgetIdRef.current);
          widgetIdRef.current = null;
        }
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme: 'light',
          callback: (token: string) => {
            setLoadError(false);
            onTokenChange(token);
          },
          'expired-callback': () => {
            onTokenChange('');
          },
          'error-callback': () => {
            setLoadError(true);
            onTokenChange('');
          },
        });
      })
      .catch(() => {
        if (active) {
          setLoadError(true);
          onTokenChange('');
        }
      });

    return () => {
      active = false;
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, onTokenChange]);

  useEffect(() => {
    if (resetSignal > 0 && widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
      onTokenChange('');
    }
  }, [resetSignal, onTokenChange]);

  if (!siteKey) return null;

  return (
    <div className="pt-1">
      <div ref={containerRef} />
      {loadError && (
        <p className="mt-1.5 text-xs text-red-600">
          Security verification could not load. Please check your connection or
          contact us directly on WhatsApp or {BUSINESS.contact.primaryPhoneDisplay}.
        </p>
      )}
    </div>
  );
}
