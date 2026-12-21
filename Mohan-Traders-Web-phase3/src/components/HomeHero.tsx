import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { MEDIA_ASSETS } from '@/config/siteContent';
import { buildWhatsAppUrl } from '@/lib/validation';
import { trackEvent } from '@/lib/analytics';
import { CommercialImage } from './CommercialImage';
import { useEnquiryModal } from './EnquiryModalContext';
import { MOTION_EASE } from './MotionPrimitives';
import { WhatsAppIcon } from './WhatsAppWidget';

export function HomeHero() {
  const { openModal } = useEnquiryModal();
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative w-full min-h-[500px] sm:min-h-[540px] lg:h-[74vh] lg:min-h-[560px] lg:max-h-[720px] flex items-center overflow-hidden bg-forest-dark">
      <div className="absolute inset-0 animate-hero-bg">
        <CommercialImage
          src={MEDIA_ASSETS.heroWarehouse.src}
          alt={MEDIA_ASSETS.heroWarehouse.alt}
          width={MEDIA_ASSETS.heroWarehouse.width}
          height={MEDIA_ASSETS.heroWarehouse.height}
          priority
          className="w-full h-full object-cover object-[80%_42%] sm:object-[74%_center] md:object-[68%_center] lg:object-right"
        />
      </div>

      {/* Mobile directional scrim keeping sugar sack visible while ensuring strong headline contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 md:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(9, 42, 33, 0.72) 0%, rgba(9, 42, 33, 0.80) 55%, rgba(9, 42, 33, 0.90) 100%)',
        }}
      />

      {/* Desktop left-side scrim leaving the sugar sack bright and natural on the right */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(9, 42, 33, 0.90) 0%, rgba(9, 42, 33, 0.72) 42%, rgba(9, 42, 33, 0.14) 72%, rgba(9, 42, 33, 0.08) 100%)',
        }}
      />

      <div className="relative z-10 container-site w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <div className="max-w-[580px]">
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: MOTION_EASE }}
            className="eyebrow text-gold mb-4"
          >
            Karnal, Haryana · Sugar Trading &amp; Supply
          </motion.p>

          <h1 className="heading-hero font-heading font-bold text-white">
            <span className="block overflow-hidden">
              <motion.span
                className="block"
                initial={prefersReduced ? false : { y: '100%', opacity: 0.3 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.56, delay: 0.06, ease: MOTION_EASE }}
              >
                Building Trust Through
              </motion.span>
            </span>
            <span className="block overflow-hidden mt-0.5">
              <motion.span
                className="block"
                initial={prefersReduced ? false : { y: '100%', opacity: 0.3 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.58, delay: 0.15, ease: MOTION_EASE }}
              >
                Trade for Over{' '}
                <span
                  className="italic font-semibold text-gold whitespace-nowrap"
                  style={{ fontFamily: 'var(--font-serif-accent)' }}
                >
                  40 Years.
                </span>
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.26, ease: MOTION_EASE }}
            className="mt-5 max-w-[500px] text-[15.5px] sm:text-[17px] text-white/90 leading-relaxed"
          >
            Wholesale sugar trading, mill-based procurement, and bulk
            institutional supply from Purani Gud Mandi, Karnal.
          </motion.p>

          <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
            <motion.button
              type="button"
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.36, ease: MOTION_EASE }}
              onClick={(e) => {
                trackEvent('bulk_rate_enquiry', {
                  placement: 'home_hero',
                  enquiry_type: 'Bulk Sugar Requirement',
                });
                openModal({
                  defaultEnquiryType: 'Bulk Sugar Requirement',
                  triggerElement: e.currentTarget,
                });
              }}
              className="btn-motion group w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[3px] bg-gold px-6 py-3.5 text-[14.5px] font-semibold text-forest-dark hover:bg-gold-light whitespace-nowrap"
            >
              <span>Enquire for Bulk Rates</span>
              <ArrowUpRight
                className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </motion.button>

            <motion.a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { placement: 'home_hero' })}
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.43, ease: MOTION_EASE }}
              className="btn-motion w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[3px] border border-white/55 bg-forest-dark/40 px-6 py-3.5 text-[14.5px] font-semibold text-white hover:bg-white/15 hover:border-white whitespace-nowrap"
            >
              <WhatsAppIcon className="w-4 h-4 text-gold shrink-0" />
              <span>WhatsApp Us</span>
            </motion.a>
          </div>
        </div>
      </div>
    </section>
  );
}
