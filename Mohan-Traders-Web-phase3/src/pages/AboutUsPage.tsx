import { Link } from 'react-router-dom';
import { MEDIA_ASSETS } from '@/config/siteContent';
import { InnerPageHero } from '@/components/InnerPageHero';
import { CommercialImage } from '@/components/CommercialImage';
import { FadeUp, ImageReveal } from '@/components/MotionPrimitives';
import { FinalCtaBanner } from '@/components/FinalCtaBanner';

const coreValues = [
  {
    number: '01',
    title: 'Integrity',
    description: 'Clear pricing discussions and honest trade representation.',
  },
  {
    number: '02',
    title: 'Experience',
    description: 'Over four decades of active wholesale sugar market knowledge.',
  },
  {
    number: '03',
    title: 'Reliability',
    description: 'Consistent follow-up from order confirmation to truck dispatch.',
  },
  {
    number: '04',
    title: 'Professionalism',
    description: 'Structured communication suited to industrial procurement teams.',
  },
  {
    number: '05',
    title: 'Long-Term Focus',
    description: 'Enduring relationships with buyers, mills, and freight associates.',
  },
];

export function AboutUsPage() {
  return (
    <>
      <InnerPageHero
        eyebrow="About Mohan Traders"
        title="Over Four Decades in Sugar Trading"
        subtitle="An established wholesale sugar trading house operating from Purani Gud Mandi, Karnal, Haryana."
        currentPage="About Us"
      />

      <section className="bg-white section-pad">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <FadeUp className="lg:col-span-6 space-y-4">
              <p className="eyebrow text-forest-natural">Our Heritage</p>
              <h2 className="heading-section font-heading font-bold text-forest-dark">
                Karnal-Based Wholesale Sugar Traders
              </h2>
              <p className="text-[15.5px] text-muted leading-relaxed">
                Operating from Purani Gud Mandi in Karnal, Haryana, Mohan Traders
                specialises exclusively in wholesale sugar trading, bulk
                procurement, and institutional supply.
              </p>
              <p className="text-[15.5px] text-muted leading-relaxed">
                We are an established commercial trading house—neither a sugar
                mill nor a retail seller. Among dedicated sugar trading
                companies in North India, our work connects industrial,
                institutional, and wholesale buyers with reliable mill-based
                sourcing and organised dispatch coordination.
              </p>
              <p className="text-sm pt-1">
                <Link
                  to="/our-business"
                  className="text-forest font-semibold underline hover:text-forest-dark"
                >
                  Explore how our business operates
                </Link>{' '}
                or see{' '}
                <Link
                  to="/why-choose-us"
                  className="text-forest font-semibold underline hover:text-forest-dark"
                >
                  why commercial buyers work with us
                </Link>
                .
              </p>
            </FadeUp>

            <ImageReveal className="lg:col-span-6">
              <div className="group aspect-[4/3] rounded-[3px] overflow-hidden bg-ivory">
                <CommercialImage
                  src={MEDIA_ASSETS.aboutWarehouse.src}
                  alt={MEDIA_ASSETS.aboutWarehouse.alt}
                  width={MEDIA_ASSETS.aboutWarehouse.width}
                  height={MEDIA_ASSETS.aboutWarehouse.height}
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </div>
            </ImageReveal>
          </div>
        </div>
      </section>

      <section className="bg-ivory section-pad border-t border-border">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <ImageReveal className="lg:col-span-6 order-2 lg:order-1">
              <div className="group aspect-[16/10] rounded-[3px] overflow-hidden bg-white">
                <CommercialImage
                  src={MEDIA_ASSETS.sugarProcurement.src}
                  alt={MEDIA_ASSETS.sugarProcurement.alt}
                  width={MEDIA_ASSETS.sugarProcurement.width}
                  height={MEDIA_ASSETS.sugarProcurement.height}
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </div>
            </ImageReveal>

            <FadeUp className="lg:col-span-6 order-1 lg:order-2 space-y-8">
              <div>
                <p className="eyebrow text-forest-natural mb-2">Approach</p>
                <h2 className="heading-section font-heading font-bold text-forest-dark">
                  Straightforward Commercial Trading
                </h2>
              </div>

              <div className="border-t border-border pt-5">
                <h3 className="font-heading text-lg font-bold text-forest-dark">
                  Vision
                </h3>
                <p className="mt-2 text-sm sm:text-[15px] text-muted leading-relaxed">
                  To remain a dependable B2B sugar trading partner for industrial
                  buyers, institutions, and wholesale merchants across India.
                </p>
              </div>

              <div className="border-t border-border pt-5">
                <h3 className="font-heading text-lg font-bold text-forest-dark">
                  Mission
                </h3>
                <p className="mt-2 text-sm sm:text-[15px] text-muted leading-relaxed">
                  To coordinate mill-based sugar procurement, bulk truckload
                  orders, and dispatch communication clearly and on schedule.
                </p>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      <section className="bg-white section-pad border-t border-border">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <FadeUp className="max-w-xl mb-10">
            <p className="eyebrow text-forest-natural mb-2.5">Principles</p>
            <h2 className="heading-section font-heading font-bold text-forest-dark">
              Core Values
            </h2>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-x-8 gap-y-6 border-t border-border pt-8">
            {coreValues.map((val, idx) => (
              <FadeUp key={val.title} delay={idx * 0.08}>
                <p className="text-xs font-semibold text-gold-text tracking-[0.12em] mb-2 tabular-nums">
                  {val.number}
                </p>
                <h3 className="font-heading text-base font-bold text-forest-dark">
                  {val.title}
                </h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  {val.description}
                </p>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      <FinalCtaBanner />
    </>
  );
}
