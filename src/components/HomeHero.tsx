import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight, MapPin, Truck, Wheat } from 'lucide-react';
import { HERO_VIDEO_SRC, MEDIA_ASSETS } from '@/config/siteContent';
import { buildWhatsAppUrl } from '@shared/business';
import { trackEvent } from '@/lib/analytics';
import { CommercialImage } from './CommercialImage';
import { useEnquiryModal } from './EnquiryModalContext';
import { WhatsAppIcon } from './WhatsAppWidget';

// Gradient keeps the text side dark enough for WCAG AA (4.5:1) at every width.
const SCRIM =
  'linear-gradient(100deg, rgba(9,42,33,0.95) 0%, rgba(16,61,48,0.88) 45%, rgba(16,61,48,0.6) 100%)';

export function HomeHero() {
  const { openModal } = useEnquiryModal();
  const prefersReduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);

  // Reduced-motion users get only the poster. The video is not mounted at all.
  // Until the preference is known the poster is shown on its own.
  const showVideo = prefersReduced === false;

  useEffect(() => {
    // React sets muted as an attribute only; autoplay needs the property too.
    if (videoRef.current) videoRef.current.muted = true;
  }, [showVideo]);

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative w-full overflow-hidden bg-forest-dark min-h-[600px] sm:min-h-[620px] lg:min-h-[640px] flex items-center"
    >
      {/* Poster: always rendered so the hero has its image before, and without, the video. */}
      <div className="absolute inset-0">
        <CommercialImage
          src={MEDIA_ASSETS.heroPoster.src}
          alt={MEDIA_ASSETS.heroPoster.alt}
          width={MEDIA_ASSETS.heroPoster.width}
          height={MEDIA_ASSETS.heroPoster.height}
          priority
          className="w-full h-full object-cover object-[70%_center] lg:object-right"
        />
      </div>

      {showVideo && (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={MEDIA_ASSETS.heroPoster.src.replace(/\.jpe?g$/i, '.avif')}
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setVideoPlaying(true)}
          className={`absolute inset-0 h-full w-full object-cover object-[70%_center] lg:object-right transition-opacity duration-700 ${
            videoPlaying ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <source src={HERO_VIDEO_SRC} type="video/mp4" />
        </video>
      )}

      <div aria-hidden="true" className="absolute inset-0" style={{ background: SCRIM }} />

      <div className="relative z-10 container-site w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="max-w-[640px]">
          <p
            className="eyebrow text-gold mb-4"
          >
            Karnal, Haryana · Sugar Trading &amp; Supply
          </p>

          <h1
            id="hero-heading"
            className="heading-hero font-heading font-bold text-white"
          >
            B2B Sugar Trading &amp; Bulk Supply from Karnal
          </h1>

          <p
            className="mt-5 max-w-[520px] text-[15.5px] sm:text-[17px] text-white/90 leading-relaxed"
          >
            Wholesale sugar, mill-based procurement and truckload supply for
            commercial, industrial and institutional buyers.
          </p>

          <div
            className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5"
          >
            <button
              type="button"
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
              className="btn-motion group w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[3px] bg-gradient-to-r from-[#D4AF37] to-[#C59A45] px-6 py-3.5 text-[14.5px] font-bold text-forest-dark shadow-lg shadow-black/20 hover:brightness-110 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-bright focus-visible:ring-offset-2 focus-visible:ring-offset-forest-dark"
            >
              <span>Request Bulk Quote</span>
              <ArrowUpRight
                className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>

            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { placement: 'home_hero' })}
              className="btn-motion w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[3px] border border-white/60 bg-white/5 px-6 py-3.5 text-[14.5px] font-semibold text-white hover:bg-white/15 hover:border-white whitespace-nowrap"
            >
              <WhatsAppIcon className="w-4 h-4 text-gold shrink-0" />
              <span>WhatsApp Us</span>
            </a>
          </div>

          <ul
            aria-label="Key Commercial Credentials"
            className="mt-9 grid grid-cols-2 sm:flex sm:flex-wrap gap-x-6 gap-y-4 border-t border-white/20 pt-6 text-[13.5px] text-white/90"
          >
            <li className="flex items-center gap-2.5">
              <span className="font-heading text-[22px] font-bold leading-none text-gold tabular-nums">
                40+
              </span>
              <span className="leading-snug">Years in sugar trade</span>
            </li>
            <li className="flex items-center gap-2">
              <Wheat className="w-4 h-4 text-gold shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Sugar only, B2B</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gold shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Karnal, Haryana</span>
            </li>
            <li className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-gold shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Truckload &amp; institutional orders</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
