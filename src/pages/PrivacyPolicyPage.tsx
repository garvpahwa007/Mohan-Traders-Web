import { BUSINESS_INFO } from '@/config/siteContent';
import { InnerPageHero } from '@/components/InnerPageHero';
import { trackEvent } from '@/lib/analytics';

export function PrivacyPolicyPage() {
  return (
    <>
      <InnerPageHero
        eyebrow="Legal & Data Handling"
        title="Privacy Policy"
        subtitle="How Mohan Traders handles business contact information shared through our commercial enquiry forms."
        currentPage="Privacy Policy"
      />

      <section className="bg-white section-pad">
        <div className="max-w-3xl mx-auto px-5 sm:px-6 lg:px-8 space-y-8 text-[15.5px] text-muted leading-relaxed">
          <div>
            <h2 className="font-heading text-2xl font-bold text-forest-dark mb-3">
              1. Information We Collect
            </h2>
            <p>
              When you submit a business enquiry on the {BUSINESS_INFO.name}{' '}
              website, we collect the commercial contact information you
              voluntarily provide, including your full name, company name,
              mobile number, optional email address, enquiry category,
              indicative quantity, delivery location, and message details.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-bold text-forest-dark mb-3">
              2. How We Use Business Enquiry Information
            </h2>
            <p>
              Information submitted through our enquiry forms is used strictly
              to respond to your wholesale sugar trading, bulk procurement,
              institutional supply, or commercial supplier enquiries. We do not
              sell, rent, or distribute your contact information to unrelated
              third parties for marketing purposes.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-bold text-forest-dark mb-3">
              3. WhatsApp &amp; Direct Communication
            </h2>
            <p>
              Choosing &ldquo;WhatsApp Us&rdquo; or &ldquo;Continue on
              WhatsApp&rdquo; redirects you to WhatsApp to initiate a direct
              business conversation with {BUSINESS_INFO.name}. Any messages
              exchanged on WhatsApp are subject to WhatsApp&rsquo;s platform
              terms and privacy practices.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-bold text-forest-dark mb-3">
              4. Security &amp; Abuse Protection
            </h2>
            <p>
              Our enquiry server applies input validation, rate limiting,
              duplicate submission checks, and optional Cloudflare Turnstile
              verification to protect our business communication channels
              against automated spam and maintain reliable service availability.
              If analytics measurement is enabled, it loads only after your
              explicit consent and never receives personal enquiry details such
              as names, email addresses, mobile numbers, or messages.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-bold text-forest-dark mb-3">
              5. Contact Us Regarding Privacy
            </h2>
            <p>
              For questions or requests concerning your submitted business
              information, please contact {BUSINESS_INFO.name} at{' '}
              <a
                href={BUSINESS_INFO.contact.emailHref}
                onClick={() =>
                  trackEvent('email_click', { placement: 'privacy_policy' })
                }
                className="text-forest font-semibold underline"
              >
                {BUSINESS_INFO.contact.email}
              </a>{' '}
              or call {BUSINESS_INFO.contact.primaryPhoneDisplay}.
            </p>
            <p className="mt-2 text-sm">
              Office Address: {BUSINESS_INFO.address.full}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
