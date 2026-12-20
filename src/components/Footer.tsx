import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ArrowUp, ExternalLink } from 'lucide-react';
import { BUSINESS_INFO, NAV_LINKS } from '@/config/siteContent';
import { openConsentPreferences, trackEvent } from '@/lib/analytics';
import { BrandLogo } from './BrandLogo';
import { usePublicEnquiryConfig } from './TurnstileWidget';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { ga4MeasurementId } = usePublicEnquiryConfig();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-forest-dark text-white pb-[calc(3.75rem+env(safe-area-inset-bottom))] md:pb-0">
      <div className="container-site px-4 sm:px-6 lg:px-8 py-12 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm text-white/75 leading-relaxed max-w-xs">
              Wholesale sugar trading, bulk procurement, and institutional
              supply from Purani Gud Mandi, Karnal, Haryana.
            </p>
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-gold pt-1">
              Over 40 Years in Sugar Trading
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="eyebrow text-gold mb-4">Navigation</h3>
            <ul className="space-y-1 md:space-y-2.5 text-sm">
              {[...NAV_LINKS, { label: 'Contact Us', href: '/contact-us' }].map(
                (item) => (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      className="inline-flex items-center min-h-[38px] md:min-h-0 text-white/80 hover:text-white transition-colors whitespace-nowrap"
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="eyebrow text-gold mb-4">Contact</h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" strokeWidth={1.6} aria-hidden="true" />
                <span className="break-words">{BUSINESS_INFO.address.full}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-gold shrink-0 mt-2 md:mt-0.5" strokeWidth={1.6} aria-hidden="true" />
                <div className="flex flex-col tabular-nums">
                  <a
                    href={BUSINESS_INFO.contact.primaryPhoneHref}
                    onClick={() =>
                      trackEvent('phone_click', { placement: 'footer', line: 'primary' })
                    }
                    className="inline-flex items-center min-h-[36px] md:min-h-0 hover:text-white transition-colors"
                  >
                    {BUSINESS_INFO.contact.primaryPhoneDisplay}
                  </a>
                  <a
                    href={BUSINESS_INFO.contact.altPhoneHref}
                    onClick={() =>
                      trackEvent('phone_click', { placement: 'footer', line: 'alternative' })
                    }
                    className="inline-flex items-center min-h-[36px] md:min-h-0 hover:text-white transition-colors"
                  >
                    {BUSINESS_INFO.contact.altPhoneDisplay}
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-gold shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <a
                  href={BUSINESS_INFO.contact.emailHref}
                  onClick={() => trackEvent('email_click', { placement: 'footer' })}
                  className="inline-flex items-center min-h-[36px] md:min-h-0 hover:text-white transition-colors break-all"
                >
                  {BUSINESS_INFO.contact.email}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="eyebrow text-gold mb-4">Location</h3>
            <div className="rounded-[3px] overflow-hidden border border-white/15 bg-forest">
              <iframe
                title="Mohan Traders Location — Purani Gud Mandi, Karnal"
                src={BUSINESS_INFO.contact.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-32 border-0"
              />
            </div>
            <a
              href={BUSINESS_INFO.contact.mapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent('get_directions_click', { placement: 'footer' })
              }
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-gold hover:text-gold-light transition-colors whitespace-nowrap"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
            </a>
          </div>
        </div>

        <div className="mt-10 sm:mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs text-white/60 text-center sm:text-left">
          <p className="leading-relaxed">© {currentYear} {BUSINESS_INFO.name}, Karnal. All rights reserved.</p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <Link
              to="/privacy-policy"
              className="inline-flex items-center min-h-[44px] md:min-h-0 hover:text-white transition-colors whitespace-nowrap"
            >
              Privacy Policy
            </Link>
            {ga4MeasurementId && (
              <button
                type="button"
                onClick={openConsentPreferences}
                className="inline-flex items-center min-h-[44px] md:min-h-0 hover:text-white transition-colors whitespace-nowrap"
              >
                Analytics Preferences
              </button>
            )}
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center min-h-[44px] md:min-h-0 gap-1.5 text-white/80 hover:text-gold transition-colors whitespace-nowrap"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
