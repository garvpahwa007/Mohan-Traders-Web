/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { buildJsonLdGraph, getSeoForPath } from '@/config/seo';
import { trackPageView } from '@/lib/analytics';
import { EnquiryModalProvider } from '@/components/EnquiryModalContext';
import { EnquiryModal } from '@/components/EnquiryModal';
import { Header } from '@/components/Header';
import { ScrollProgress } from '@/components/ScrollProgress';
import { Footer } from '@/components/Footer';
import { WhatsAppWidget } from '@/components/WhatsAppWidget';
import { BackToTopButton } from '@/components/BackToTopButton';
import { ConsentBanner } from '@/components/ConsentBanner';
import { MOTION_EASE } from '@/components/MotionPrimitives';
import { usePublicEnquiryConfig } from '@/components/TurnstileWidget';
import { HomePage } from '@/pages/HomePage';
import { AboutUsPage } from '@/pages/AboutUsPage';
import { SugarTradingSupplyPage } from '@/pages/SugarTradingSupplyPage';
import { OurBusinessPage } from '@/pages/OurBusinessPage';
import { WhyChooseUsPage } from '@/pages/WhyChooseUsPage';
import { ContactUsPage } from '@/pages/ContactUsPage';
import { PrivacyPolicyPage } from '@/pages/PrivacyPolicyPage';
import { ThankYouPage } from '@/pages/ThankYouPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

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
      <motion.div
        key={location.pathname}
        initial={prefersReduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={prefersReduced ? undefined : { opacity: 0 }}
        transition={{ duration: prefersReduced ? 0 : 0.2, ease: MOTION_EASE }}
      >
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
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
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
            <EnquiryModal />
          </div>
        </EnquiryModalProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
