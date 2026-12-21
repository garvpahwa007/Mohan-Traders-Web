import { Link } from 'react-router-dom';
import { MEDIA_ASSETS, WHY_CHOOSE_BENEFITS } from '@/config/siteContent';
import { InnerPageHero } from '@/components/InnerPageHero';
import { CommercialImage } from '@/components/CommercialImage';
import { FadeUp, ImageReveal } from '@/components/MotionPrimitives';
import { FinalCtaBanner } from '@/components/FinalCtaBanner';

export function WhyChooseUsPage() {
  return (
    <>
      <InnerPageHero
        eyebrow="Our Strengths"
        title="Experience You Can Rely On."
        subtitle="Over four decades of focused wholesale sugar trading, mill-based procurement, and dependable supply coordination."
        currentPage="Why Choose Us"
      />

      <section className="bg-white section-pad">
        <div className="container-site px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center mb-16">
            <FadeUp className="lg:col-span-6 space-y-4">
              <p className="eyebrow text-forest-natural">Established Trade</p>
              <h2 className="heading-section font-heading font-bold text-forest-dark">
                Built on Steady Execution
              </h2>
              <p className="text-[15.5px] text-muted leading-relaxed">
                In wholesale commodity trading, trust is earned through years of
                keeping commitments. Operating from Karnal, Haryana, Mohan
                Traders brings more than 40 years of continuous experience to
                every buyer and supplier conversation.
              </p>
              <p className="text-[15.5px] text-muted leading-relaxed">
                Because sugar is our sole commodity, procurement teams working
                with wholesale sugar suppliers in India deal directly with
                experienced traders who understand commercial execution.
              </p>
              <p className="text-sm pt-1">
                Ready to discuss a requirement?{' '}
                <Link
                  to="/contact-us"
                  className="text-forest font-semibold underline hover:text-forest-dark"
                >
                  Contact our Karnal trading desk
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8 border-t border-border pt-10">
            {WHY_CHOOSE_BENEFITS.map((pillar, idx) => (
              <FadeUp key={pillar.title} delay={idx * 0.08}>
                <div className="pb-6 border-b border-border h-full">
                  <p className="text-xs font-semibold text-gold-text tracking-[0.12em] mb-2.5 tabular-nums">
                    {pillar.number}
                  </p>
                  <h3 className="font-heading text-lg font-bold text-forest-dark">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-[15px] text-muted leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      <FinalCtaBanner />
    </>
  );
}
