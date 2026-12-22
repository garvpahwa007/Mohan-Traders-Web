import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { INDUSTRIES_SERVED, MEDIA_ASSETS } from '@/config/siteContent';
import { InnerPageHero } from '@/components/InnerPageHero';
import { CommercialImage } from '@/components/CommercialImage';
import { FadeUp, ImageReveal } from '@/components/MotionPrimitives';
import { ProcessTimeline } from '@/components/ProcessTimeline';
import { FinalCtaBanner } from '@/components/FinalCtaBanner';
import { useEnquiryModal } from '@/components/EnquiryModalContext';
import { trackEvent } from '@/lib/analytics';

const coordinationSteps = [
  {
    number: '01',
    title: 'Buyer Requirements',
    text: 'Reviewing required volume (MT), delivery destination, and schedule.',
  },
  {
    number: '02',
    title: 'Sugar Sourcing',
    text: 'Checking availability across mill-based and commercial supply channels.',
  },
  {
    number: '03',
    title: 'Commercial Coordination',
    text: 'Clear rate discussions, trade terms, and order confirmation.',
  },
  {
    number: '04',
    title: 'Logistics Follow-Up',
    text: 'Scheduling truckload dispatch and updating transit status.',
  },
];

export function OurBusinessPage() {
  const { openModal } = useEnquiryModal();

  return (
    <>
      <InnerPageHero
        eyebrow="Our Business Model"
        title="Connecting Mills & Suppliers with Bulk Buyers"
        subtitle="How Mohan Traders coordinates wholesale sugar orders across sourcing, terms, and dispatch."
        currentPage="Our Business"
      />

      <section className="bg-white section-pad">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <FadeUp className="lg:col-span-5 space-y-4">
              <p className="eyebrow text-forest-natural">Commercial Role</p>
              <h2 className="heading-section font-heading font-bold text-forest-dark">
                Structured B2B Sugar Trading
              </h2>
              <p className="text-[15.5px] text-muted leading-relaxed">
                As established wholesale sugar dealers in Haryana, whether
                coordinating a single truckload for a commercial merchant or
                recurring volume for a food manufacturer, we manage the full
                sequence with straightforward communication.
              </p>
              <p className="text-sm pt-1">
                <Link
                  to="/sugar-trading-supply"
                  className="text-forest font-semibold underline hover:text-forest-dark"
                >
                  View our sugar trading and bulk supply services
                </Link>
                .
              </p>
            </FadeUp>

            <FadeUp delay={0.08} className="lg:col-span-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 border-t border-border">
                {coordinationSteps.map((step) => (
                  <div key={step.number} className="py-5 border-b border-border">
                    <p className="text-xs font-semibold text-gold-text tracking-[0.12em] mb-1.5 tabular-nums">
                      {step.number}
                    </p>
                    <h3 className="font-heading text-base font-bold text-forest-dark">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-muted leading-relaxed">
                      {step.text}
                    </p>
                  </div>
                ))}
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      <section className="bg-ivory section-pad border-t border-border">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <FadeUp className="max-w-xl mb-12">
            <p className="eyebrow text-forest-natural mb-2.5">Workflow</p>
            <h2 className="heading-section font-heading font-bold text-forest-dark">
              From Requirement to Dispatch
            </h2>
          </FadeUp>
          <ProcessTimeline />
        </div>
      </section>

      <section className="bg-white section-pad border-t border-border">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <FadeUp className="max-w-xl mb-10">
            <p className="eyebrow text-forest-natural mb-2.5">Buyer Segments</p>
            <h2 className="heading-section font-heading font-bold text-forest-dark">
              Who We Work With
            </h2>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 border-t border-border">
            {INDUSTRIES_SERVED.map((item) => (
              <div key={item.title} className="py-6 border-b border-border">
                <h3 className="font-heading text-[17px] font-bold text-forest-dark">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-muted leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-forest-dark text-white section-pad">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <FadeUp className="lg:col-span-6 space-y-5">
              <p className="eyebrow text-gold">Mills &amp; Suppliers</p>
              <h2 className="heading-section font-heading font-bold text-white">
                Partner With Our Procurement Desk
              </h2>
              <p className="text-white/80 text-[15.5px] leading-relaxed">
                Sugar mills and wholesale suppliers looking to discuss trade
                availability or supply opportunities can contact our team
                directly.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    trackEvent('supplier_enquiry', { placement: 'our_business_page' });
                    openModal({
                      defaultEnquiryType: 'Sugar Mill / Supplier Enquiry',
                      triggerElement: e.currentTarget,
                    });
                  }}
                  className="btn-motion group inline-flex items-center gap-2 rounded-[3px] bg-gold px-6 py-3.5 text-[14.5px] font-semibold text-forest-dark hover:bg-gold-light whitespace-nowrap"
                >
                  <span>Supplier Enquiry</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </FadeUp>

            <ImageReveal className="lg:col-span-6">
              <div className="group aspect-[16/9] rounded-[3px] overflow-hidden">
                <CommercialImage
                  src={MEDIA_ASSETS.sugarProcurement.src}
                  alt={MEDIA_ASSETS.sugarProcurement.alt}
                  width={MEDIA_ASSETS.sugarProcurement.width}
                  height={MEDIA_ASSETS.sugarProcurement.height}
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </div>
            </ImageReveal>
          </div>
        </div>
      </section>

      <FinalCtaBanner />
    </>
  );
}
