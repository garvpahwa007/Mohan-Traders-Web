/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useEffect, useState } from 'react';
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m, useReducedMotion } from 'framer-motion';
import { buildJsonLdGraph, getSeoForPath } from '@/config/seo';
import { trackPageView } from '@/lib/analytics';
import { EnquiryModalProvider, useEnquiryModal } from '@/components/EnquiryModalContext';
import { Header } from '@/components/Header';
import { ScrollProgress } from '@/components/ScrollProgress';
import { Footer } from '@/components/Footer';
import { WhatsAppWidget } from '@/components/WhatsAppWidget';
import { BackToTopButton } from '@/components/BackToTopButton';
import { ConsentBanner } from '@/components/ConsentBanner';
import { MOTION_EASE } from '@/components/MotionPrimitives';
import { usePublicEnquiryConfig } from '@/components/TurnstileWidget';
import { HomePage } from '@/pages/HomePage';

// Route-level code splitting. The homepage is eager (it is the landing page);
// every other route loads on demand, and idle time prefetches them.
const loadAboutUsPage = () => import('@/pages/AboutUsPage');
const loadSugarTradingSupplyPage = () => import('@/pages/SugarTradingSupplyPage');
const loadOurBusinessPage = () => import('@/pages/OurBusinessPage');
const loadWhyChooseUsPage = () => import('@/pages/WhyChooseUsPage');
const loadContactUsPage = () => import('@/pages/ContactUsPage');
const loadPrivacyPolicyPage = () => import('@/pages/PrivacyPolicyPage');
const loadThankYouPage = () => import('@/pages/ThankYouPage');
const loadNotFoundPage = () => import('@/pages/NotFoundPage');

const AboutUsPage = lazy(() => loadAboutUsPage().then((m) => ({ default: m.AboutUsPage })));
const SugarTradingSupplyPage = lazy(() => loadSugarTradingSupplyPage().then((m) => ({ default: m.SugarTradingSupplyPage })));
const OurBusinessPage = lazy(() => loadOurBusinessPage().then((m) => ({ default: m.OurBusinessPage })));
const WhyChooseUsPage = lazy(() => loadWhyChooseUsPage().then((m) => ({ default: m.WhyChooseUsPage })));
const ContactUsPage = lazy(() => loadContactUsPage().then((m) => ({ default: m.ContactUsPage })));
const PrivacyPolicyPage = lazy(() => loadPrivacyPolicyPage().then((m) => ({ default: m.PrivacyPolicyPage })));
const ThankYouPage = lazy(() => loadThankYouPage().then((m) => ({ default: m.ThankYouPage })));
const NotFoundPage = lazy(() => loadNotFoundPage().then((m) => ({ default: m.NotFoundPage })));
const EnquiryModal = lazy(() =>
  import('@/components/EnquiryModal').then((m) => ({ default: m.EnquiryModal }))
);

/**
 * Reserves the main area while a route chunk loads: a banner block sized like
 * the sub-page hero and a content block below it, so the footer stays put.
 */
function RouteFallback() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col">
      <span className="sr-only">Loading page</span>
      <div
        aria-hidden="true"
        className="min-h-[260px] sm:min-h-[320px] bg-forest-dark border-b border-white/10 motion-safe:animate-pulse"
      />
      <div aria-hidden="true" className="min-h-[600px] w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" />
    </div>
  );
}

/** Starts downloading the other routes once the browser is idle. */
function usePrefetchRoutes() {
  useEffect(() => {
    const start = () => {
      void loadAboutUsPage();
      void loadSugarTradingSupplyPage();
      void loadOurBusinessPage();
      void loadWhyChooseUsPage();
      void loadContactUsPage();
      void loadPrivacyPolicyPage();
      void loadThankYouPage();
      void loadNotFoundPage();
    };
    // Wait until the page has loaded and the browser is idle, so prefetching
    // never competes with the homepage's first paint or LCP image.
    let cancelled = false;
    const schedule = () => {
      if (cancelled) return;
      if (window.requestIdleCallback) window.requestIdleCallback(start, { timeout: 5000 });
      else window.setTimeout(start, 3000);
    };
    const onLoad = () => window.setTimeout(schedule, 2500);
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('load', onLoad);
    };
  }, []);
}

/**
 * The enquiry form (and its validation code) loads the first time it opens.
 * It stays mounted afterwards so its close animation still plays.
 */
function LazyEnquiryModal() {
  const { isOpen } = useEnquiryModal();
  const [wanted, setWanted] = useState(false);
  useEffect(() => {
    if (isOpen) setWanted(true);
  }, [isOpen]);
  if (!wanted) return null;
  return (
    <Suspense fallback={null}>
      <EnquiryModal />
    </Suspense>
  );
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function RouteMetaAndScroll() {
  const { pathname, hash } = useLocation();
  const { siteUrl } = usePublicEnquiryConfig();

  useEffect(() => {
    const seo = getSeoForPath(pathname);
    const origin = siteUrl || window.location.origin;
    const canonicalUrl = `${origin}${seo.path === '/' ? '/' : seo.path}`;

    document.title = seo.title;
    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'robots', seo.robots);
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);

    let canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (seo.robots.startsWith('index')) {
      if (!canonicalEl) {
        canonicalEl = document.createElement('link');
        canonicalEl.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalEl);
      }
      canonicalEl.setAttribute('href', canonicalUrl);
    } else if (canonicalEl) {
      canonicalEl.remove();
    }

    const jsonLdData = JSON.stringify(buildJsonLdGraph(origin, seo));
    let scriptEl = document.querySelector<HTMLScriptElement>(
      'script[type="application/ld+json"]'
    );
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.setAttribute('type', 'application/ld+json');
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = jsonLdData;

    trackPageView(pathname, seo.title);

    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash, siteUrl]);

  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.div
        key={location.pathname}
        initial={prefersReduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={prefersReduced ? undefined : { opacity: 0 }}
        transition={{ duration: prefersReduced ? 0 : 0.2, ease: MOTION_EASE }}
      >
        <Suspense fallback={<RouteFallback />}>
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about-us" element={<AboutUsPage />} />
            <Route
              path="/sugar-trading-supply"
              element={<SugarTradingSupplyPage />}
            />
            <Route path="/our-business" element={<OurBusinessPage />} />
            <Route path="/why-choose-us" element={<WhyChooseUsPage />} />
            <Route path="/contact-us" element={<ContactUsPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/thank-you" element={<ThankYouPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </m.div>
    </AnimatePresence>
  );
}

export default function App() {
  usePrefetchRoutes();
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
      <BrowserRouter>
        <EnquiryModalProvider>
          <RouteMetaAndScroll />
          <div className="min-h-screen flex flex-col bg-white text-charcoal">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-white focus:text-forest-dark focus:px-4 focus:py-2.5 focus:rounded-[3px] focus:shadow-lg focus:ring-2 focus:ring-forest font-semibold"
            >
              Skip to main content
            </a>
            <ScrollProgress />
            <Header />
            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
              <AnimatedRoutes />
            </main>
            <Footer />
            <BackToTopButton />
            <WhatsAppWidget />
            <ConsentBanner />
            <LazyEnquiryModal />
          </div>
        </EnquiryModalProvider>
      </BrowserRouter>
      </LazyMotion>
    </MotionConfig>
  );
}
