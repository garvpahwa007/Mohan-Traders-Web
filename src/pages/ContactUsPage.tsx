import { MapPin, Phone, Mail, ExternalLink } from 'lucide-react';
import { BUSINESS_INFO } from '@/config/siteContent';
import { buildWhatsAppUrl } from '@/lib/validation';
import { InnerPageHero } from '@/components/InnerPageHero';
import { BusinessEnquiryForm } from '@/components/BusinessEnquiryForm';
import { WhatsAppIcon } from '@/components/WhatsAppWidget';
import { trackEvent } from '@/lib/analytics';

export function ContactUsPage() {
  return (
    <>
      <InnerPageHero
        eyebrow="Contact"
        title="Speak With Our Trading Desk"
        subtitle="Reach Mohan Traders in Karnal, Haryana for wholesale sugar purchases, bulk requirements, or supplier enquiries."
        currentPage="Contact Us"
      />

      <section className="bg-ivory section-pad">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-border rounded-[4px] p-5 sm:p-8 space-y-6">
                <div className="pb-5 border-b border-border">
                  <p className="eyebrow text-forest-natural mb-1">Office</p>
                  <h2 className="font-heading text-xl font-bold text-forest-dark">
                    {BUSINESS_INFO.name}
                  </h2>
                </div>

                <div className="space-y-5 text-sm sm:text-[15px]">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-forest shrink-0 mt-1" strokeWidth={1.75} />
                    <div>
                      <p className="font-semibold text-charcoal">Address</p>
                      <p className="text-muted mt-0.5">
                        {BUSINESS_INFO.address.line1}
                        <br />
                        {BUSINESS_INFO.address.city}, {BUSINESS_INFO.address.state},{' '}
                        {BUSINESS_INFO.address.country}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-forest shrink-0 mt-1" strokeWidth={1.75} />
                    <div className="space-y-1 tabular-nums">
                      <p className="font-semibold text-charcoal">Telephone</p>
                      <p className="mt-0.5">
                        <a
                          href={BUSINESS_INFO.contact.primaryPhoneHref}
                          onClick={() =>
                            trackEvent('phone_click', {
                              placement: 'contact_card',
                              line: 'primary',
                            })
                          }
                          className="font-medium text-forest-dark hover:text-forest hover:underline"
                        >
                          {BUSINESS_INFO.contact.primaryPhoneDisplay}
                        </a>
                        <span className="text-muted text-xs ml-2">Primary</span>
                      </p>
                      <p>
                        <a
                          href={BUSINESS_INFO.contact.altPhoneHref}
                          onClick={() =>
                            trackEvent('phone_click', {
                              placement: 'contact_card',
                              line: 'alternative',
                            })
                          }
                          className="font-medium text-forest-dark hover:text-forest hover:underline"
                        >
                          {BUSINESS_INFO.contact.altPhoneDisplay}
                        </a>
                        <span className="text-muted text-xs ml-2">Alternative</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-forest shrink-0 mt-1" strokeWidth={1.75} />
                    <div>
                      <p className="font-semibold text-charcoal">Email</p>
                      <a
                        href={BUSINESS_INFO.contact.emailHref}
                        onClick={() =>
                          trackEvent('email_click', { placement: 'contact_card' })
                        }
                        className="text-forest-dark font-medium hover:text-forest hover:underline break-all mt-0.5 inline-block"
                      >
                        {BUSINESS_INFO.contact.email}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={BUSINESS_INFO.contact.primaryPhoneHref}
                    onClick={() =>
                      trackEvent('phone_click', {
                        placement: 'contact_cta',
                        line: 'primary',
                      })
                    }
                    className="btn-motion min-h-[46px] inline-flex items-center justify-center gap-2 rounded-[3px] bg-forest px-4 py-3 text-sm font-semibold text-white hover:bg-forest-dark whitespace-nowrap"
                  >
                    <Phone className="w-4 h-4 text-gold shrink-0" strokeWidth={1.75} />
                    <span>Call Primary</span>
                  </a>

                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('whatsapp_click', { placement: 'contact_cta' })
                    }
                    className="btn-motion min-h-[46px] inline-flex items-center justify-center gap-2 rounded-[3px] border border-input-border bg-white px-4 py-3 text-sm font-semibold text-forest-dark hover:border-forest hover:bg-ivory whitespace-nowrap"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-forest-natural shrink-0" />
                    <span>WhatsApp Us</span>
                  </a>
                </div>
              </div>

              <div className="bg-white border border-border rounded-[4px] overflow-hidden">
                <iframe
                  title="Mohan Traders — Purani Gud Mandi, Karnal, Haryana, India"
                  src={BUSINESS_INFO.contact.mapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-60 border-0"
                />
                <div className="px-4 py-3 flex items-center justify-between bg-white border-t border-border">
                  <span className="text-xs text-muted">
                    Purani Gud Mandi, Karnal
                  </span>
                  <a
                    href={BUSINESS_INFO.contact.mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('get_directions_click', {
                        placement: 'contact_page',
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-dark hover:text-forest whitespace-nowrap"
                  >
                    <span>Directions</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <BusinessEnquiryForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
