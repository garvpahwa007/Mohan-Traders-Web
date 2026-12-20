export const BUSINESS_INFO = {
  name: 'Mohan Traders',
  legalDescriptor: 'Sugar Trading & Institutional Supply',
  tagline: 'Building Trust Through Trade for Over 40 Years.',
  experienceYears: 40,
  experienceBadge: '40+',
  address: {
    line1: 'Purani Gud Mandi',
    city: 'Karnal',
    state: 'Haryana',
    country: 'India',
    full: 'Purani Gud Mandi, Karnal, Haryana, India',
    short: 'Purani Gud Mandi, Karnal, Haryana',
  },
  contact: {
    primaryPhoneDisplay: '+91 9050150350',
    primaryPhoneHref: 'tel:+919050150350',
    altPhoneDisplay: '+91 9255408855',
    altPhoneHref: 'tel:+919255408855',
    whatsappNumber: '919050150350',
    email: 'mohantraderskarnal@gmail.com',
    emailHref: 'mailto:mohantraderskarnal@gmail.com',
    mapsEmbedUrl:
      'https://maps.google.com/maps?q=Purani+Gud+Mandi,+Karnal,+Haryana,+India&t=&z=15&ie=UTF8&iwloc=&output=embed',
    mapsDirectionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Purani+Gud+Mandi+Karnal+Haryana+India',
  },
} as const;

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about-us' },
  { label: 'Sugar Supply', href: '/sugar-trading-supply' },
  { label: 'Our Business', href: '/our-business' },
  { label: 'Why Us', href: '/why-choose-us' },
] as const;

export const ENQUIRY_TYPES = [
  'Wholesale Sugar Purchase',
  'Bulk Sugar Requirement',
  'Industrial Sugar Supply',
  'Institutional Procurement',
  'Sugar Mill / Supplier Enquiry',
  'Other Business Enquiry',
] as const;

export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

export const MEDIA_ASSETS = {
  heroWarehouse: {
    src: '/src/assets/images/hero_sugar_1797745286198.jpg',
    alt: 'Open off-white woven commercial sugar sack filled with white granulated sugar inside a wholesale warehouse in Karnal, Haryana',
    objectPosition: 'object-center',
    width: 1376,
    height: 768,
  },
  aboutWarehouse: {
    src: '/src/assets/images/about_warehouse_1797745284796.jpg',
    alt: 'Palletized rows of white woven wholesale sugar sacks inside a commercial storage warehouse',
    objectPosition: 'object-center',
    width: 1200,
    height: 896,
  },
  wholesaleSugar: {
    src: '/src/assets/images/wholesale_sugar_1797745285949.jpg',
    alt: 'Close-up of white granulated sugar crystals supplied in bulk wholesale volumes by Mohan Traders',
    objectPosition: 'object-center',
    width: 1264,
    height: 848,
  },
  bulkSupply: {
    src: '/src/assets/images/bulk_supply_1797745286454.jpg',
    alt: 'Stacked white commercial sugar sacks prepared for industrial and institutional bulk sugar supply',
    objectPosition: 'object-center',
    width: 1264,
    height: 848,
  },
  freightLogistics: {
    src: '/src/assets/images/sugar_logistics_1797745286546.jpg',
    alt: 'Cargo truck positioned at a wholesale sugar warehouse dock for truckload dispatch coordination',
    objectPosition: 'object-center',
    width: 1264,
    height: 848,
  },
  sugarProcurement: {
    src: '/src/assets/images/sugar_procurement_1797745287014.jpg',
    alt: 'North Indian sugar mill facility and truck dispatch yard supporting mill-based sugar procurement',
    objectPosition: 'object-center',
    width: 1376,
    height: 768,
  },
} as const;

export const HOME_SERVICES = [
  {
    id: 'wholesale-sugar-trading',
    number: '01',
    title: 'Wholesale Sugar Trading',
    description:
      'Direct B2B sugar trading for wholesale buyers, distributors, and commercial traders.',
    href: '/sugar-trading-supply#wholesale-sugar-trading',
    image: MEDIA_ASSETS.wholesaleSugar,
  },
  {
    id: 'bulk-sugar-supply',
    number: '02',
    title: 'Industrial & Bulk Supply',
    description:
      'Coordinated bulk procurement for food manufacturers, beverage units, and institutions.',
    href: '/sugar-trading-supply#bulk-sugar-supply',
    image: MEDIA_ASSETS.bulkSupply,
  },
  {
    id: 'dispatch-logistics',
    number: '03',
    title: 'Procurement & Logistics',
    description:
      'Mill-based sourcing, truckload orders, and dispatch coordination through to delivery.',
    href: '/sugar-trading-supply#dispatch-logistics',
    image: MEDIA_ASSETS.freightLogistics,
  },
] as const;

export const WHY_CHOOSE_BENEFITS = [
  {
    number: '01',
    title: 'Over 40 Years in Sugar',
    description:
      'Four decades of continuous participation in wholesale sugar markets from Karnal, Haryana.',
  },
  {
    number: '02',
    title: 'Dedicated Commodity Focus',
    description:
      'We deal exclusively in sugar, keeping our market tracking and trade execution sharp.',
  },
  {
    number: '03',
    title: 'Bulk Order Capability',
    description:
      'Structured handling for truckload purchases, industrial consumption, and institutional demand.',
  },
  {
    number: '04',
    title: 'Mill-Based Sourcing',
    description:
      'Direct coordination with sugar mills and established commercial suppliers.',
  },
  {
    number: '05',
    title: 'Dispatch Coordination',
    description:
      'Clear scheduling and transport follow-up from loading readiness to buyer destination.',
  },
  {
    number: '06',
    title: 'Long-Term Relationships',
    description:
      'Plain, dependable dealings built to support repeat commercial business year after year.',
  },
] as const;

export const INDUSTRIES_SERVED = [
  {
    title: 'Food Manufacturers',
    description: 'Regular bulk sugar supply aligned with production schedules.',
  },
  {
    title: 'Beverage Manufacturers',
    description: 'Consistent procurement coordination for bottling and processing plants.',
  },
  {
    title: 'Industrial Sugar Buyers',
    description: 'Truckload sugar orders structured for industrial operations.',
  },
  {
    title: 'Institutional Purchasers',
    description: 'Wholesale supply for large institutional procurement desks.',
  },
  {
    title: 'Wholesale Sugar Buyers',
    description: 'Direct B2B trading for merchants and commercial distributors.',
  },
  {
    title: 'Bulk Commodity Buyers',
    description: 'High-volume sugar trade coordination and dispatch follow-up.',
  },
] as const;

export const BUSINESS_PROCESS_STEPS = [
  {
    step: '01',
    title: 'Requirement Discussion',
    description:
      'Share your approximate quantity (MT), delivery city, and expected schedule.',
  },
  {
    step: '02',
    title: 'Mill-Based Sourcing',
    description:
      'We check current availability across our sugar mill and supplier network.',
  },
  {
    step: '03',
    title: 'Commercial Terms',
    description:
      'Clear rate discussions, loading schedule, and trade terms agreed upfront.',
  },
  {
    step: '04',
    title: 'Order Confirmation',
    description:
      'Documentation finalised and bulk transaction confirmed between both parties.',
  },
  {
    step: '05',
    title: 'Dispatch & Delivery',
    description:
      'Truckload loading and transit coordination communicated until completion.',
  },
] as const;

export const FAQ_ITEMS = [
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
