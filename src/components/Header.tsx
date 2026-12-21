import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MapPin, Mail, Phone, X } from 'lucide-react';
import { BUSINESS_INFO, NAV_LINKS } from '@/config/siteContent';
import { buildWhatsAppUrl } from '@/lib/validation';
import { trackEvent } from '@/lib/analytics';
import { BrandLogo } from './BrandLogo';

export function Header() {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Move focus into the drawer when it opens and back to the menu button when
  // it closes. wasOpenRef stops this running on first mount.
  useEffect(() => {
    if (mobileOpen) {
      wasOpenRef.current = true;
      drawerCloseRef.current?.focus({ preventScroll: true });
      return;
    }
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      menuButtonRef.current?.focus({ preventScroll: true });
    }
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Inert the page behind the drawer so focus and screen readers stay in it.
    const inertedNodes: HTMLElement[] = [];
    const overlay = overlayRef.current;
    if (overlay?.parentElement) {
      Array.from(overlay.parentElement.children).forEach((child) => {
        if (child !== overlay && child instanceof HTMLElement && !child.inert) {
          child.inert = true;
          inertedNodes.push(child);
        }
      });
    }

    const focusableSelector =
      'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !drawerRef.current) return;
      const focusables = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(focusableSelector)
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      inertedNodes.forEach((node) => {
        node.inert = false;
      });
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Quiet Corporate Utility Bar */}
      <aside aria-label="Business contact details" className="hidden sm:block bg-forest-dark text-white/80 text-[12.5px] border-b border-white/10">
        <div className="container-site px-5 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <MapPin className="w-3.5 h-3.5 text-gold shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{BUSINESS_INFO.address.short}</span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <a
              href={BUSINESS_INFO.contact.emailHref}
              onClick={() => trackEvent('email_click', { placement: 'header_bar' })}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 text-gold shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{BUSINESS_INFO.contact.email}</span>
            </a>
            <span className="text-white/25" aria-hidden="true">|</span>
            <a
              href={BUSINESS_INFO.contact.primaryPhoneHref}
              onClick={() =>
                trackEvent('phone_click', { placement: 'header_bar', line: 'primary' })
              }
              className="inline-flex items-center gap-1.5 font-medium text-white hover:text-gold transition-colors whitespace-nowrap tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-gold shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{BUSINESS_INFO.contact.primaryPhoneDisplay}</span>
            </a>
          </div>
        </div>
      </aside>

      {/* Main Sticky Header */}
      <header
        className={`sticky top-0 z-40 w-full bg-white border-b border-border transition-shadow duration-200 ${
          scrolled ? 'shadow-[0_4px_20px_-10px_rgba(9,42,33,0.12)]' : 'shadow-none'
        }`}
      >
        <div
          className={`container-site px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 lg:gap-8 transition-[height] duration-200 ${
            scrolled ? 'h-[62px]' : 'h-[64px] sm:h-[74px]'
          }`}
        >
          <BrandLogo compact={scrolled} />

          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`relative py-2 text-[14px] whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-forest-dark font-semibold'
                      : 'text-charcoal/80 font-medium hover:text-forest-dark'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="active-nav-underline"
                      transition={{
                        duration: prefersReduced ? 0 : 0.26,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-forest"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact-us"
              className="btn-motion hidden lg:inline-flex items-center justify-center rounded-[3px] bg-forest px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-forest-dark whitespace-nowrap shrink-0"
            >
              Contact Us
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls={mobileOpen ? 'mobile-navigation-drawer' : undefined}
              className="lg:hidden relative inline-flex items-center justify-center w-11 h-11 rounded-[3px] border border-border text-forest-dark hover:bg-ivory transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
            >
              <span className="sr-only">Menu</span>
              <span className="relative w-5 h-3.5 block" aria-hidden="true">
                <motion.span
                  animate={
                    mobileOpen
                      ? { rotate: 45, y: 6 }
                      : { rotate: 0, y: 0 }
                  }
                  transition={{ duration: prefersReduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-0 top-0 block h-[1.75px] w-5 bg-forest-dark origin-center"
                />
                <motion.span
                  animate={mobileOpen ? { opacity: 0, scaleX: 0.4 } : { opacity: 1, scaleX: 1 }}
                  transition={{ duration: prefersReduced ? 0 : 0.16 }}
                  className="absolute left-0 top-[6px] block h-[1.75px] w-5 bg-forest-dark origin-center"
                />
                <motion.span
                  animate={
                    mobileOpen
                      ? { rotate: -45, y: -6 }
                      : { rotate: 0, y: 0 }
                  }
                  transition={{ duration: prefersReduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-0 top-[12px] block h-[1.75px] w-5 bg-forest-dark origin-center"
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Panel */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            ref={overlayRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.2 }}
            className="fixed inset-0 z-50 lg:hidden bg-forest-dark/60"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileOpen(false);
            }}
          >
            <motion.aside
              ref={drawerRef}
              id="mobile-navigation-drawer"
              initial={prefersReduced ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="ml-auto h-full w-[88%] max-w-[320px] bg-white shadow-2xl flex flex-col justify-between overflow-y-auto overscroll-contain"
              aria-label="Mobile Navigation"
            >
              <div>
                <div className="flex items-center justify-between px-4 h-[64px] border-b border-border">
                  <BrandLogo compact />
                  <button
                    ref={drawerCloseRef}
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="w-11 h-11 inline-flex items-center justify-center rounded-[3px] text-charcoal hover:bg-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                  >
                    <X className="w-5 h-5" strokeWidth={1.75} />
                  </button>
                </div>

                <nav className="py-2 divide-y divide-border/70">
                  {[...NAV_LINKS, { label: 'Contact Us', href: '/contact-us' }].map(
                    (link, idx) => {
                      const isActive =
                        link.href === '/'
                          ? pathname === '/'
                          : pathname.startsWith(link.href);

                      return (
                        <motion.div
                          key={link.href}
                          initial={prefersReduced ? false : { opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: prefersReduced ? 0 : 0.03 * idx }}
                        >
                          <Link
                            to={link.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center justify-between px-5 min-h-[50px] py-3.5 text-[15.5px] transition-colors whitespace-nowrap ${
                              isActive
                                ? 'bg-ivory text-forest-dark font-semibold'
                                : 'text-charcoal font-medium hover:bg-ivory/60'
                            }`}
                          >
                            <span>{link.label}</span>
                            {isActive && (
                              <span className="w-1.5 h-1.5 bg-gold rounded-full" aria-hidden="true" />
                            )}
                          </Link>
                        </motion.div>
                      );
                    }
                  )}
                </nav>
              </div>

              <div
                className="p-5 border-t border-border bg-ivory space-y-2.5"
                style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}
              >
                <a
                  href={BUSINESS_INFO.contact.primaryPhoneHref}
                  onClick={() =>
                    trackEvent('phone_click', { placement: 'mobile_drawer', line: 'primary' })
                  }
                  className="btn-motion w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[3px] bg-forest px-4 py-3 text-[15px] font-semibold text-white whitespace-nowrap tabular-nums"
                >
                  <Phone className="w-4 h-4 text-gold shrink-0" />
                  <span>{BUSINESS_INFO.contact.primaryPhoneDisplay}</span>
                </a>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('whatsapp_click', { placement: 'mobile_drawer' })
                  }
                  className="btn-motion w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[3px] border border-input-border bg-white px-4 py-3 text-[15px] font-semibold text-forest-dark whitespace-nowrap"
                >
                  <span>WhatsApp Us</span>
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
