import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  HOME_SERVICES,
  INDUSTRIES_SERVED,
  MEDIA_ASSETS,
  WHY_CHOOSE_BENEFITS,
} from '@/config/siteContent';
import { CommercialImage } from '@/components/CommercialImage';
import { FadeUp, ImageReveal } from '@/components/MotionPrimitives';
import { HomeHero } from '@/components/HomeHero';
import { TrustStrip } from '@/components/TrustStrip';
import { ProcessTimeline } from '@/components/ProcessTimeline';
import { FaqAccordion } from '@/components/FaqAccordion';
import { FinalCtaBanner } from '@/components/FinalCtaBanner';

export function HomePage() {
  return (
    <>
      <HomeHero />
      <TrustStrip />

      {/* About Mohan Traders — Clean Unobstructed Editorial Split */}
      <section id="about-preview" className="bg-ivory section-pad">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <ImageReveal className="lg:col-span-6">
              <div className="group aspect-[4/3] w-full overflow-hidden bg-white rounded-[3px]">
                <CommercialImage
                  src={MEDIA_ASSETS.aboutWarehouse.src}
                  alt={MEDIA_ASSETS.aboutWarehouse.alt}
                  width={MEDIA_ASSETS.aboutWarehouse.width}
                  height={MEDIA_ASSETS.aboutWarehouse.height}
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </div>
              <p className="mt-3 text-xs text-muted flex items-center justify-between border-b border-border pb-3">
                <span>Organised wholesale sugar storage</span>
                <span className="font-medium text-forest-dark tabular-nums">Karnal, Haryana</span>
              </p>
            </ImageReveal>

            <FadeUp className="lg:col-span-6">
              <p className="eyebrow text-forest-natural mb-3">
                About Mohan Traders
              </p>
              <h2 className="heading-section font-heading font-bold text-forest-dark">
                A Legacy of Trust. A Commitment to Trade.
              </h2>

              <div className="mt-5 space-y-4 text-[15.5px] text-muted leading-relaxed">
                <p>
                  Operating from Purani Gud Mandi, Karnal, Haryana, Mohan
                  Traders has more than 40 years of direct experience as sugar
                  wholesalers in Karnal and North India.
                </p>
                <p>
                  We focus exclusively on sugar—serving as bulk sugar suppliers
                  in Haryana handling wholesale trade, bulk sugar procurement,
                  and institutional supply for industrial buyers.
                </p>
                <p>
                  Our business is built on straight terms, timely follow-up, and
                  long-term commercial relationships.
                </p>
              </div>

              <div className="mt-7 pt-6 border-t border-border flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link
                  to="/about-us"
                  className="btn-motion group inline-flex items-center gap-2 rounded-[3px] bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-dark whitespace-nowrap"
                >
                  <span>About Our Firm</span>
                  <ArrowRight className="w-4 h-4 text-gold transition-transform duration-200 group-hover:translate-x-1 shrink-0" />
                </Link>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* Services Section — Editorial Photography Columns (No Boxed Cards) */}
      <section className="bg-white section-pad">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <FadeUp className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 pb-6 border-b border-border">
            <div className="max-w-xl">
              <p className="eyebrow text-forest-natural mb-2.5">What We Do</p>
              <h2 className="heading-section font-heading font-bold text-forest-dark">
                Sugar Trading &amp; Supply
              </h2>
            </div>
            <Link
              to="/sugar-trading-supply"
              className="group inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-forest hover:text-forest-dark whitespace-nowrap"
            >
              <span>View all capabilities</span>
              <ArrowRight className="w-4 h-4 text-gold-text transition-transform duration-200 group-hover:translate-x-1 shrink-0" />
            </Link>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-12">
            {HOME_SERVICES.map((service, idx) => (
              <FadeUp key={service.id} delay={idx * 0.08}>
                <Link
                  to={service.href}
                  className="group flex flex-col h-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-ivory rounded-[3px]">
                    <CommercialImage
                      src={service.image.src}
                      alt={service.image.alt}
                      width={service.image.width}
                      height={service.image.height}
                      className={`w-full h-full object-cover ${service.image.objectPosition} transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105`}
                    />
                  </div>
                  <div className="pt-5 pb-5 border-b border-border flex flex-col flex-1">
                    <p className="text-xs font-semibold text-gold-text tracking-[0.1em] mb-1.5 tabular-nums">
                      {service.number}
                    </p>
                    <h3 className="heading-card font-heading font-bold text-forest-dark group-hover:text-forest transition-colors">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-[15px] text-muted leading-relaxed flex-1">
                      {service.description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-dark group-hover:text-forest whitespace-nowrap">
                      <span>Learn more</span>
                      <ArrowRight className="w-4 h-4 text-gold-text transition-transform duration-200 group-hover:translate-x-1 shrink-0" />
                    </span>
                  </div>
                </Link>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us — Single Authoritative Forest Green Band */}
      <section className="bg-forest text-white section-pad">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <FadeUp className="max-w-xl">
              <p className="eyebrow text-gold mb-2.5">Why Mohan Traders</p>
              <h2 className="heading-section font-heading font-bold text-white">
                Built on Four Decades of Trade Experience
              </h2>
            </FadeUp>

            <FadeUp delay={0.08}>
              <Link
                to="/why-choose-us"
                className="btn-motion group inline-flex items-center gap-2 rounded-[3px] border border-gold/55 px-5 py-2.5 text-sm font-semibold text-gold hover:bg-gold hover:text-forest-dark whitespace-nowrap"
              >
                <span>Our Strengths</span>
                <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </FadeUp>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8 border-t border-white/15 pt-10">
            {WHY_CHOOSE_BENEFITS.map((item, idx) => (
              <FadeUp
                key={item.title}
                delay={idx * 0.08}
                className="pb-6 border-b border-white/12"
              >
                <p className="text-xs font-semibold text-gold tracking-[0.12em] mb-2.5 tabular-nums">
                  {item.number}
                </p>
                <h3 className="font-heading text-lg font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-white/75 leading-relaxed">
                  {item.description}
                </p>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* Industries We Serve — Hairline Ledger Grid (No Boxed Icons / Hover Invert) */}
      <section className="bg-white section-pad">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <FadeUp className="max-w-xl mb-10">
            <p className="eyebrow text-forest-natural mb-2.5">Who We Supply</p>
            <h2 className="heading-section font-heading font-bold text-forest-dark">
              Commercial Sectors Served
            </h2>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 border-t border-border">
            {INDUSTRIES_SERVED.map((industry, idx) => (
              <FadeUp key={industry.title} delay={idx * 0.08}>
                <div className="py-6 border-b border-border">
                  <h3 className="font-heading text-[17px] font-bold text-forest-dark">
                    {industry.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-muted leading-relaxed">
                    {industry.description}
                  </p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* Business Process */}
      <section className="bg-ivory section-pad border-t border-border">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <FadeUp className="max-w-xl mb-12">
            <p className="eyebrow text-forest-natural mb-2.5">How We Work</p>
            <h2 className="heading-section font-heading font-bold text-forest-dark">
              From Requirement to Dispatch
            </h2>
          </FadeUp>

          <ProcessTimeline />
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="bg-white section-pad border-t border-border">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            <FadeUp className="lg:col-span-4">
              <p className="eyebrow text-forest-natural mb-2.5">FAQs</p>
              <h2 className="heading-section font-heading font-bold text-forest-dark">
                Common Trade Questions
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] text-muted leading-relaxed">
                Straightforward answers for bulk buyers, manufacturers, and
                sugar mills.
              </p>
              <Link
                to="/contact-us"
                className="mt-6 group inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-forest hover:text-forest-dark whitespace-nowrap"
              >
                <span>Contact our desk</span>
                <ArrowRight className="w-4 h-4 text-gold-text transition-transform duration-200 group-hover:translate-x-1 shrink-0" />
              </Link>
            </FadeUp>

            <div className="lg:col-span-8">
              <FaqAccordion />
            </div>
          </div>
        </div>
      </section>

      <FinalCtaBanner />
    </>
  );
}
