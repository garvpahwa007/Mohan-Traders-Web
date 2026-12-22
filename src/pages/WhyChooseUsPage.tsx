import { Link } from 'react-router-dom';
import { MEDIA_ASSETS, WHY_CHOOSE_BENEFITS } from '@/config/siteContent';
import { InnerPageHero } from '@/components/InnerPageHero';
import { CommercialImage } from '@/components/CommercialImage';
import { FadeUp, ImageReveal, StaggerGroup, StaggerItem } from '@/components/MotionPrimitives';
import { FeatureIcon } from '@/components/FeatureIcon';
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

          <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 pt-10 border-t border-border">
            {WHY_CHOOSE_BENEFITS.map((pillar) => (
              <StaggerItem key={pillar.title} className="h-full">
                <div className="h-full rounded-[3px] border border-border p-6 transition duration-300 motion-safe:hover:-translate-y-0.5 hover:border-gold">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[3px] bg-ivory text-forest-natural">
                    <FeatureIcon name={pillar.icon} className="w-5 h-5" />
                  </span>
                  <h3 className="mt-4 font-heading text-lg font-bold text-forest-dark">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-[15px] text-muted leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <FinalCtaBanner />
    </>
  );
}
