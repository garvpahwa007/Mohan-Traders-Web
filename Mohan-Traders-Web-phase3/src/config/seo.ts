export interface RouteSeoMeta {
  path: string;
  label: string;
  title: string;
  description: string;
  robots: string;
  priority: string;
  changefreq: 'weekly' | 'monthly' | 'yearly';
  inSitemap: boolean;
  breadcrumbName?: string;
  prerenderHeading: string;
  prerenderSubheading: string;
  prerenderParagraphs: string[];
  prerenderLinks?: Array<{ label: string; href: string }>;
}

export const VERIFIED_BUSINESS = {
  name: 'Mohan Traders',
  descriptor: 'Sugar Trading & Institutional Supply',
  streetAddress: 'Purani Gud Mandi',
  addressLocality: 'Karnal',
  addressRegion: 'Haryana',
  addressCountry: 'IN',
  primaryPhone: '+91 9050150350',
  altPhone: '+91 9255408855',
  email: 'mohantraderskarnal@gmail.com',
  whatsappNumber: '919050150350',
  ogImagePath: '/og-mohan-traders.jpg',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt:
    'Mohan Traders — Wholesale sugar sack inside a Karnal commercial warehouse',
  heroImagePath: '/src/assets/images/hero_sugar_1797745286198.jpg',
} as const;

export const PAGE_SEO: Record<string, RouteSeoMeta> = {
  '/': {
    path: '/',
    label: 'Home',
    title: 'Mohan Traders | Sugar Wholesalers in Karnal, Haryana',
    description:
      'Sugar wholesalers in Karnal with 40+ years of experience. Bulk sugar suppliers in Haryana for wholesale trading, mill-based sourcing, and institutional supply.',
    robots: 'index, follow',
    priority: '1.0',
    changefreq: 'weekly',
    inSitemap: true,
    prerenderHeading: 'Building Trust Through Trade for Over 40 Years.',
    prerenderSubheading:
      'Sugar wholesalers in Karnal, Haryana — wholesale trading, bulk sugar procurement, and institutional supply.',
    prerenderParagraphs: [
      'Mohan Traders is an established B2B sugar trading house operating from Purani Gud Mandi, Karnal, Haryana, with over 40 years of continuous participation in wholesale sugar markets.',
      'As bulk sugar suppliers in Haryana and sugar traders in North India, we focus exclusively on wholesale sugar trading, industrial sugar supply, institutional procurement, and coordinated truckload dispatch.',
    ],
    prerenderLinks: [
      { label: 'About Us', href: '/about-us' },
      { label: 'Sugar Trading & Supply', href: '/sugar-trading-supply' },
      { label: 'Our Business', href: '/our-business' },
      { label: 'Why Choose Us', href: '/why-choose-us' },
      { label: 'Contact Us', href: '/contact-us' },
    ],
  },
  '/about-us': {
    path: '/about-us',
    label: 'About Us',
    title: 'About Mohan Traders | Sugar Traders in Karnal, North India',
    description:
      'Meet Mohan Traders, among the experienced sugar trading companies in Karnal, Haryana. Over 40 years in wholesale sugar trading and mill-based procurement.',
    robots: 'index, follow',
    priority: '0.8',
    changefreq: 'monthly',
    inSitemap: true,
    breadcrumbName: 'About Us',
    prerenderHeading: 'Over Four Decades in Sugar Trading',
    prerenderSubheading:
      'Established sugar traders in North India based at Purani Gud Mandi, Karnal, Haryana.',
    prerenderParagraphs: [
      'Mohan Traders specialises exclusively in wholesale sugar trading, bulk sugar procurement, and institutional sugar supply from Karnal, Haryana.',
      'Our commercial role connects sugar mills and wholesale suppliers with industrial buyers, food and beverage manufacturers, and commercial traders across straightforward trade terms.',
    ],
  },
  '/sugar-trading-supply': {
    path: '/sugar-trading-supply',
    label: 'Sugar Trading & Supply',
    title: 'Bulk Sugar Procurement & Industrial Supply | Mohan Traders',
    description:
      'Industrial sugar suppliers and institutional sugar suppliers offering wholesale sugar trading, bulk sugar procurement, mill sourcing, and truckload dispatch.',
    robots: 'index, follow',
    priority: '0.9',
    changefreq: 'weekly',
    inSitemap: true,
    breadcrumbName: 'Sugar Trading & Supply',
    prerenderHeading: 'Wholesale Sugar Trading & Bulk Supply',
    prerenderSubheading:
      'Industrial sugar suppliers, institutional sugar suppliers, and mill-based bulk sugar procurement from Karnal.',
    prerenderParagraphs: [
      'Explore wholesale sugar trading, industrial and institutional sugar supply, mill-based sugar procurement, and truckload dispatch coordination handled solely in B2B volumes.',
      'Contact Mohan Traders in Karnal for bulk sugar requirements and regular commercial supply discussions.',
    ],
    prerenderLinks: [
      { label: 'Wholesale Sugar Trading', href: '/sugar-trading-supply#wholesale-sugar-trading' },
      { label: 'Industrial & Institutional Supply', href: '/sugar-trading-supply#bulk-sugar-supply' },
      { label: 'Mill-Based Procurement', href: '/sugar-trading-supply#mill-based-procurement' },
      { label: 'Dispatch & Logistics', href: '/sugar-trading-supply#dispatch-logistics' },
    ],
  },
  '/our-business': {
    path: '/our-business',
    label: 'Our Business',
    title: 'Wholesale Sugar Dealers in Haryana | Our Business — Mohan Traders',
    description:
      'How Mohan Traders operates as wholesale sugar dealers in Haryana, coordinating mill-based sourcing, commercial terms, and bulk truckload dispatch for buyers.',
    robots: 'index, follow',
    priority: '0.8',
    changefreq: 'monthly',
    inSitemap: true,
    breadcrumbName: 'Our Business',
    prerenderHeading: 'Connecting Mills & Suppliers with Bulk Buyers',
    prerenderSubheading:
      'Wholesale sugar dealers in Haryana managing structured B2B sourcing, commercial terms, and dispatch.',
    prerenderParagraphs: [
      'From requirement discussion and mill-based sourcing to commercial confirmation and dispatch follow-up, Mohan Traders manages every step of wholesale sugar transactions clearly.',
      'We work with food manufacturers, beverage plants, industrial buyers, institutional purchasers, sugar mills, and commercial wholesale traders.',
    ],
  },
  '/why-choose-us': {
    path: '/why-choose-us',
    label: 'Why Choose Us',
    title: 'Why Choose Mohan Traders | Wholesale Sugar Suppliers in India',
    description:
      'Why buyers work with Mohan Traders among wholesale sugar suppliers in India: 40+ years in sugar, dedicated commodity focus, mill sourcing, and clear dispatch.',
    robots: 'index, follow',
    priority: '0.8',
    changefreq: 'monthly',
    inSitemap: true,
    breadcrumbName: 'Why Choose Us',
    prerenderHeading: 'Experience You Can Rely On.',
    prerenderSubheading:
      'Dedicated focus on wholesale sugar trading, bulk order handling, and long-term buyer relationships.',
    prerenderParagraphs: [
      'More than four decades of continuous sugar market participation from Karnal, Haryana, backed by mill-based sourcing and attentive dispatch coordination.',
      'Dealing exclusively in sugar keeps our market understanding and B2B execution direct and reliable.',
    ],
  },
  '/contact-us': {
    path: '/contact-us',
    label: 'Contact Us',
    title: 'Contact Mohan Traders | Sugar Suppliers in Karnal, Haryana',
    description:
      'Contact Mohan Traders, sugar suppliers in Karnal at Purani Gud Mandi, Haryana. Call +91 9050150350 or send a bulk sugar enquiry to our trading desk.',
    robots: 'index, follow',
    priority: '0.9',
    changefreq: 'monthly',
    inSitemap: true,
    breadcrumbName: 'Contact Us',
    prerenderHeading: 'Speak With Our Trading Desk',
    prerenderSubheading:
      'Purani Gud Mandi, Karnal, Haryana, India · +91 9050150350 · +91 9255408855 · mohantraderskarnal@gmail.com',
    prerenderParagraphs: [
      'Reach Mohan Traders for wholesale sugar trading, bulk sugar procurement, industrial supply, institutional enquiries, or sugar mill and supplier discussions.',
    ],
  },
  '/privacy-policy': {
    path: '/privacy-policy',
    label: 'Privacy Policy',
    title: 'Privacy Policy | Mohan Traders, Karnal',
    description:
      'Privacy Policy describing how Mohan Traders handles business enquiry information and optional analytics consent submitted through this website.',
    robots: 'index, follow',
    priority: '0.3',
    changefreq: 'yearly',
    inSitemap: true,
    breadcrumbName: 'Privacy Policy',
    prerenderHeading: 'Privacy Policy',
    prerenderSubheading:
      'How Mohan Traders handles business enquiry details and privacy preferences.',
    prerenderParagraphs: [
      'Mohan Traders collects only the commercial enquiry information voluntarily provided by visitors to respond to wholesale sugar trading and supply requests.',
    ],
  },
  '/thank-you': {
    path: '/thank-you',
    label: 'Thank You',
    title: 'Enquiry Received | Mohan Traders',
    description:
      'Your business enquiry has been received by Mohan Traders in Karnal, Haryana.',
    robots: 'noindex, nofollow',
    priority: '0.0',
    changefreq: 'yearly',
    inSitemap: false,
    prerenderHeading: 'Thank You for Contacting Mohan Traders.',
    prerenderSubheading: 'Your enquiry has been forwarded to our trading desk in Karnal.',
    prerenderParagraphs: [],
  },
};

export const NOT_FOUND_SEO: RouteSeoMeta = {
  path: '/404',
  label: 'Not Found',
  title: 'Page Not Found | Mohan Traders',
  description:
    'The requested page could not be found. Return to Mohan Traders for wholesale sugar trading and bulk supply enquiries from Karnal, Haryana.',
  robots: 'noindex, nofollow',
  priority: '0.0',
  changefreq: 'yearly',
  inSitemap: false,
  prerenderHeading: 'Page Not Found',
  prerenderSubheading:
    'Return to Mohan Traders homepage or contact our trading desk in Karnal.',
  prerenderParagraphs: [],
};

export const SITEMAP_PATHS = Object.values(PAGE_SEO)
  .filter((item) => item.inSitemap)
  .map((item) => item.path);

export const VERIFIED_FAQ_SCHEMA_ITEMS = [
  {
    question: 'How do I enquire about current bulk sugar rates?',
    answer:
      'Submit an enquiry using the "Enquire for Bulk Rates" button, send us a message on WhatsApp, or call +91 9050150350 or +91 9255408855 during business hours.',
  },
  {
    question: 'What details should I share for a rate enquiry?',
    answer:
      'Your name, company name, contact number, approximate quantity required in Metric Tonnes, and target delivery location help us respond accurately.',
  },
  {
    question: 'Do you handle full truckload bulk orders?',
    answer:
      'Yes. Mohan Traders operates strictly in B2B wholesale sugar trading and handles bulk truckload transactions for commercial, industrial, and institutional buyers.',
  },
  {
    question: 'Can food and beverage manufacturers discuss regular supply?',
    answer:
      'Yes. Industrial procurement teams can speak directly with our trading desk regarding recurring bulk sugar requirements.',
  },
  {
    question: 'Can sugar mills and suppliers reach out?',
    answer:
      'Yes. We welcome trade enquiries from sugar mills and wholesale suppliers. Select "Sugar Mill / Supplier Enquiry" in our enquiry form or contact us directly.',
  },
  {
    question: 'Where is your office located?',
    answer:
      'Our office is at Purani Gud Mandi, Karnal, Haryana, India. You can reach us at +91 9050150350, +91 9255408855, or mohantraderskarnal@gmail.com.',
  },
] as const;

export function getSeoForPath(pathname: string): RouteSeoMeta {
  const cleanPath =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname || '/';
  return PAGE_SEO[cleanPath] ?? NOT_FOUND_SEO;
}

export function normalizeBaseUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return null;
  }
}

/**
 * Generates strictly verified JSON-LD structured data without inventing
 * ratings, reviews, opening hours, founding dates, awards, or supply zones.
 */
export function buildJsonLdGraph(
  baseUrl: string | null,
  seo: RouteSeoMeta
): Record<string, unknown> {
  const origin = baseUrl || '';
  const canonicalUrl = origin ? `${origin}${seo.path === '/' ? '/' : seo.path}` : undefined;
  const imageUrl = origin ? `${origin}${VERIFIED_BUSINESS.ogImagePath}` : undefined;

  const organization: Record<string, unknown> = {
    '@type': 'Organization',
    ...(origin ? { '@id': `${origin}/#organization`, url: `${origin}/` } : {}),
    name: VERIFIED_BUSINESS.name,
    description:
      'Wholesale sugar trading house specialising in bulk sugar procurement, industrial sugar supply, and institutional sugar supply from Karnal, Haryana.',
    email: VERIFIED_BUSINESS.email,
    telephone: VERIFIED_BUSINESS.primaryPhone,
    ...(imageUrl ? { image: imageUrl } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: VERIFIED_BUSINESS.streetAddress,
      addressLocality: VERIFIED_BUSINESS.addressLocality,
      addressRegion: VERIFIED_BUSINESS.addressRegion,
      addressCountry: VERIFIED_BUSINESS.addressCountry,
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: VERIFIED_BUSINESS.primaryPhone,
        contactType: 'sales',
        email: VERIFIED_BUSINESS.email,
      },
      {
        '@type': 'ContactPoint',
        telephone: VERIFIED_BUSINESS.altPhone,
        contactType: 'sales',
      },
    ],
  };

  const localBusiness: Record<string, unknown> = {
    '@type': 'LocalBusiness',
    ...(origin ? { '@id': `${origin}/#localbusiness`, url: `${origin}/` } : {}),
    name: VERIFIED_BUSINESS.name,
    description:
      'Karnal-based B2B sugar trading house offering wholesale sugar trading, bulk procurement, mill-based sourcing, and institutional supply.',
    telephone: [VERIFIED_BUSINESS.primaryPhone, VERIFIED_BUSINESS.altPhone],
    email: VERIFIED_BUSINESS.email,
    ...(imageUrl ? { image: imageUrl } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: VERIFIED_BUSINESS.streetAddress,
      addressLocality: VERIFIED_BUSINESS.addressLocality,
      addressRegion: VERIFIED_BUSINESS.addressRegion,
      addressCountry: VERIFIED_BUSINESS.addressCountry,
    },
  };

  const graph: Array<Record<string, unknown>> = [organization, localBusiness];

  if (seo.breadcrumbName && origin) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${origin}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: seo.breadcrumbName,
          item: canonicalUrl,
        },
      ],
    });
  }

  if (seo.path === '/' || seo.path === '/sugar-trading-supply') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: VERIFIED_FAQ_SCHEMA_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
