import { motion, useReducedMotion } from 'framer-motion';
import { Phone } from 'lucide-react';
import { BUSINESS_INFO } from '@/config/siteContent';
import { buildWhatsAppUrl } from '@/lib/validation';
import { trackEvent } from '@/lib/analytics';

export function WhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.82 14.01c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.91-1.26-4.81-4.2-4.96-4.4-.15-.2-1.19-1.58-1.19-3.02 0-1.44.75-2.14 1.02-2.43.27-.29.59-.36.79-.36.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.18-.31.39-.45.52-.15.15-.31.31-.13.61.18.3.8 1.31 1.71 2.12 1.18 1.05 2.17 1.38 2.48 1.53.3.15.48.13.66-.07.18-.2.76-.88.96-1.19.2-.3.4-.25.67-.15.27.1 1.73.81 2.03.96.3.15.5.22.57.34.07.13.07.72-.17 1.4z" />
    </svg>
  );
}

export function WhatsAppWidget() {
  const prefersReduced = useReducedMotion();
  const whatsappUrl = buildWhatsAppUrl();

  return (
    <>
      {/* Desktop-only floating WhatsApp action (no duplicate button on mobile) */}
      <motion.aside
        aria-label="WhatsApp Us"
        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="hidden md:flex fixed bottom-6 right-6 z-30 items-center group"
      >
        <span className="mr-3 px-3 py-1.5 rounded-[3px] bg-forest-dark text-white text-xs font-medium shadow-md opacity-0 translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0 transition-all duration-200 whitespace-nowrap">
          WhatsApp Trade Desk
        </span>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp Us: chat with Mohan Traders"
          onClick={() =>
            trackEvent('whatsapp_click', { placement: 'floating_desktop' })
          }
          className="flex items-center justify-center w-12 h-12 rounded-[3px] bg-[#197A45] text-white shadow-lg hover:bg-[#146539] active:scale-[0.97] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <WhatsAppIcon className="w-5 h-5" />
        </a>
      </motion.aside>

      {/* Mobile sticky contact bar with iPhone safe-area inset & 48px touch targets */}
      <nav
        aria-label="Quick contact"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-border shadow-[0_-2px_12px_rgba(9,42,33,0.08)] grid grid-cols-2"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <a
          href={BUSINESS_INFO.contact.primaryPhoneHref}
          onClick={() =>
            trackEvent('phone_click', { placement: 'mobile_sticky_bar', line: 'primary' })
          }
          className="flex items-center justify-center gap-2 min-h-[48px] text-sm font-semibold text-forest-dark border-r border-border active:bg-ivory whitespace-nowrap"
        >
          <Phone className="w-4 h-4 text-forest shrink-0" strokeWidth={1.75} />
          <span>Call Now</span>
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent('whatsapp_click', { placement: 'mobile_sticky_bar' })
          }
          className="flex items-center justify-center gap-2 min-h-[48px] text-sm font-semibold bg-forest text-white active:bg-forest-dark whitespace-nowrap"
        >
          <WhatsAppIcon className="w-4 h-4 text-gold shrink-0" />
          <span>WhatsApp Us</span>
        </a>
      </nav>
    </>
  );
}
