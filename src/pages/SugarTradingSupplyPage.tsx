import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { MEDIA_ASSETS, type FeatureIconName } from '@/config/siteContent';
import type { EnquiryType } from '@shared/enquiry';
import { InnerPageHero } from '@/components/InnerPageHero';
import { CommercialImage } from '@/components/CommercialImage';
import { FadeUp, ImageReveal, StaggerGroup, StaggerItem } from '@/components/MotionPrimitives';
import { FeatureIcon } from '@/components/FeatureIcon';
import { FaqAccordion } from '@/components/FaqAccordion';
import { FinalCtaBanner } from '@/components/FinalCtaBanner';
import { useEnquiryModal } from '@/components/EnquiryModalContext';
import { trackEvent } from '@/lib/analytics';

interface SugarHighlight {
  label: string;
  icon: FeatureIconName;
}

interface ServiceBlock {
  id: string;
  eyebrow: string;
  title: string;
  paragraphs: string[];
  highlights: SugarHighlight[];
  enquiryType: EnquiryType;
  ctaLabel: string;
  image: (typeof MEDIA_ASSETS)[keyof typeof MEDIA_ASSETS];
  aspect: string;
}

const SERVICE_BLOCKS: ServiceBlock[] = [
  {
    id: 'wholesale-sugar-trading',
    eyebrow: 'Wholesale Trading',
    title: 'Wholesale Sugar Trading & Bulk Supply',
    paragraphs: [
      'Direct B2B sugar trading for wholesale buyers, distributors, and commercial commodity purchasers.',
      'Focusing solely on sugar allows our desk to respond clearly on availability, volumes, and commercial terms.',
    ],
    highlights: [
      { label: 'Direct wholesale sugar trading', icon: 'Store' },
      { label: 'Bulk supply coordination', icon: 'Boxes' },
      { label: 'Clear trade terms and follow-up', icon: 'FileCheck' },
    ],
    enquiryType: 'Wholesale Sugar Purchase',
    ctaLabel: 'Enquire for Wholesale',
    image: MEDIA_ASSETS.wholesaleSugar,
    aspect: 'aspect-[3/2]',
  },
  {
    id: 'bulk-sugar-supply',
    eyebrow: 'Industrial & Institutional',
    title: 'Industrial & Institutional Sugar Supply',
    paragraphs: [
      'We support food manufacturers, beverage plants, and institutional procurement teams with steady bulk supply coordination.',
      'Requirements are aligned with recurring consumption cycles and target delivery destinations.',
    ],
    highlights: [
      { label: 'Food and beverage manufacturing supply', icon: 'Factory' },
      { label: 'Institutional procurement coordination', icon: 'Building2' },
      { label: 'Single commercial point of contact', icon: 'MessageCircle' },
    ],
    enquiryType: 'Industrial Sugar Supply',
    ctaLabel: 'Discuss Industrial Supply',
    image: MEDIA_ASSETS.bulkSupply,
    aspect: 'aspect-[3/2]',
  },
  {
    id: 'mill-based-procurement',
    eyebrow: 'Commercial Sourcing',
    title: 'Mill-Based Sugar Procurement',
    paragraphs: [
      'Established relationships with sugar mills and wholesale suppliers underpin our sourcing operations.',
      'We match commercial buyer requirements with suitable mill availability while keeping terms straightforward for both sides.',
    ],
    highlights: [
      { label: 'Mill-based sourcing channels', icon: 'Wheat' },
      { label: 'Direct supplier coordination', icon: 'Handshake' },
      { label: 'Aligned loading and commercial terms', icon: 'Scale' },
    ],
    enquiryType: 'Institutional Procurement',
    ctaLabel: 'Enquire for Procurement',
    image: MEDIA_ASSETS.sugarProcurement,
    aspect: 'aspect-[16/9]',
  },
  {
    id: 'dispatch-logistics',
    eyebrow: 'Dispatch & Freight',
    title: 'Truckload Orders & Dispatch Coordination',
    paragraphs: [
      'Once an order is confirmed, we coordinate bulk truckload dispatch and transportation communication through to completion.',
      'Clear updates between loading point and buyer destination keep commercial schedules predictable.',
    ],
    highlights: [
      { label: 'Full truckload transactions', icon: 'Truck' },
      { label: 'Freight and loading coordination', icon: 'Route' },
      { label: 'Status updates through delivery', icon: 'ClipboardCheck' },
    ],
    enquiryType: 'Bulk Sugar Requirement',
    ctaLabel: 'Enquire for Dispatch',
    image: MEDIA_ASSETS.freightLogistics,
    aspect: 'aspect-[3/2]',
  },
];

export function SugarTradingSupplyPage() {
  const { openModal } = useEnquiryModal();
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const timer = window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [hash]);

  return (
    <>
      <InnerPageHero
        eyebrow="Sugar Trading & Supply"
        title="Wholesale Sugar Trading & Bulk Supply"
        subtitle="Dedicated B2B sugar trading, mill-based procurement, industrial supply, and truckload dispatch coordination."
        currentPage="Sugar Trading & Supply"
      />

      {SERVICE_BLOCKS.map((block, index) => {
        const isEven = index % 2 === 0;
        return (
          <section
            key={block.id}
            id={block.id}
            className={`${isEven ? 'bg-white' : 'bg-ivory'} section-pad border-t border-border scroll-mt-20`}
          >
            <div className="container-site px-5 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <ImageReveal
                  className={`lg:col-span-6 ${
                    isEven ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <div className={`group ${block.aspect} w-full rounded-[3px] overflow-hidden bg-ivory`}>
                    <CommercialImage
                      src={block.image.src}
                      alt={block.image.alt}
                      width={block.image.width}
                      height={block.image.height}
                      className={`w-full h-full object-cover ${block.image.objectPosition} transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]`}
                    />
                  </div>
                </ImageReveal>

                <FadeUp
                  className={`lg:col-span-6 space-y-5 ${
                    isEven ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <p className="eyebrow text-forest-natural">{block.eyebrow}</p>
                  <h2 className="heading-section font-heading font-bold text-forest-dark">
                    {block.title}
                  </h2>

                  {block.paragraphs.map((text) => (
                    <p key={text} className="text-[15.5px] text-muted leading-relaxed">
                      {text}
                    </p>
                  ))}

                  <StaggerGroup className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    {block.highlights.map((h) => (
                      <StaggerItem key={h.label} className="h-full">
                        <div className="flex h-full flex-col gap-3 rounded-[3px] border border-border bg-white p-4 transition-all duration-300 motion-safe:hover:-translate-y-1 hover:border-gold-metal/60 hover:shadow-xl hover:shadow-forest-dark/10">
                          <span className="inline-flex h-9 w-9 items-center justify-center rounded-[3px] bg-ivory text-forest-natural">
                            <FeatureIcon name={h.icon} className="w-4 h-4" />
                          </span>
                          <span className="text-sm font-semibold text-forest-dark leading-snug">{h.label}</span>
                        </div>
                      </StaggerItem>
                    ))}
                  </StaggerGroup>

                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        trackEvent('bulk_rate_enquiry', {
                          placement: `service_${block.id}`,
                          enquiry_type: block.enquiryType,
                        });
                        openModal({
                          defaultEnquiryType: block.enquiryType,
                          triggerElement: e.currentTarget,
                        });
                      }}
                      className="btn-motion group inline-flex items-center gap-2 rounded-[3px] bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-dark whitespace-nowrap"
                    >
                      <span>{block.ctaLabel}</span>
                      <ArrowUpRight className="w-4 h-4 text-gold shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>
                </FadeUp>
              </div>
            </div>
          </section>
        );
      })}

      <section className="bg-white section-pad border-t border-border">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <FadeUp className="mb-10">
              <p className="eyebrow text-forest-natural mb-2">FAQs</p>
              <h2 className="heading-section font-heading font-bold text-forest-dark">
                Common Trade Questions
              </h2>
            </FadeUp>
            <FaqAccordion />
          </div>
        </div>
      </section>

      <FinalCtaBanner />
    </>
  );
}
