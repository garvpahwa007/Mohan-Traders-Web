import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeft, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '@/config/siteContent';
import { buildWhatsAppUrl } from '@/lib/validation';
import { WhatsAppIcon } from '@/components/WhatsAppWidget';
import { trackEvent } from '@/lib/analytics';

export function ThankYouPage() {
  return (
    <section className="bg-ivory py-20 sm:py-28">
      <div className="max-w-xl mx-auto px-5 sm:px-6 text-center">
        <div className="mx-auto w-14 h-14 rounded-[3px] bg-forest text-gold flex items-center justify-center mb-6">
          <CheckCircle2 className="w-7 h-7" strokeWidth={1.75} />
        </div>

        <p className="eyebrow text-forest-natural mb-3">Enquiry Received</p>
        <h1 className="heading-section font-heading font-bold text-forest-dark">
          Thank You for Contacting Mohan Traders.
        </h1>
        <p className="mt-4 text-muted text-[15.5px] leading-relaxed">
          Your enquiry has been forwarded to our trading desk in Karnal. We will
          review your requirement and get in touch shortly.
        </p>

        <div className="mt-8 p-6 rounded-[4px] bg-white border border-border text-sm space-y-3">
          <p className="font-semibold text-forest-dark">
            Need to reach us sooner?
          </p>
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3">
            <a
              href={BUSINESS_INFO.contact.primaryPhoneHref}
              onClick={() =>
                trackEvent('phone_click', { placement: 'thank_you', line: 'primary' })
              }
              className="btn-motion w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-[3px] bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark whitespace-nowrap tabular-nums"
            >
              <Phone className="w-4 h-4 text-gold shrink-0" strokeWidth={1.75} />
              <span>{BUSINESS_INFO.contact.primaryPhoneDisplay}</span>
            </a>

            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent('whatsapp_click', { placement: 'thank_you' })
              }
              className="btn-motion w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-[3px] border border-input-border bg-white px-5 py-2.5 text-sm font-semibold text-forest-dark hover:border-forest hover:bg-ivory whitespace-nowrap"
            >
              <WhatsAppIcon className="w-4 h-4 text-forest-natural shrink-0" />
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>

        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-forest-dark hover:text-forest whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Return to Home</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
