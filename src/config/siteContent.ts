/**
 * Website content for the browser app: navigation, services, trust points,
 * FAQ and image metadata.
 *
 * Business details (name, phone, address, WhatsApp, email) are NOT here.
 * They live in shared/business.ts so the server and the browser use one copy.
 * Enquiry types live in shared/enquiry.ts for the same reason.
 *
 * This file is imported by server code too (through src/config/seo.ts), so
 * it must use relative imports only, never the "@" or "@shared" aliases.
 */
import { BUSINESS } from '../../shared/business.ts';
import type { EnquiryType } from '../../shared/enquiry.ts';

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about-us' },
  { label: 'Sugar Supply', href: '/sugar-trading-supply' },
  { label: 'Our Business', href: '/our-business' },
  { label: 'Why Us', href: '/why-choose-us' },
] as const;

/**
 * Hero loop video. Not yet supplied: until /videos/hero-sugar-loop.mp4 is
 * uploaded, the poster image below is shown and the video is not visible.
 */
export const HERO_VIDEO_SRC = '/videos/hero-sugar-loop.mp4';

/** Icon names used by FeatureIcon (src/components/FeatureIcon.tsx). */
export type FeatureIconName =
  | 'Store'
  | 'Factory'
  | 'Truck'
  | 'Package'
  | 'GlassWater'
  | 'Building2'
  | 'Boxes'
  | 'Wheat'
  | 'Route'
  | 'Warehouse'
  | 'Scale'
  | 'FileCheck'
  | 'MessageCircle'
  | 'Handshake'
  | 'Target'
  | 'MapPin'
  | 'ClipboardCheck'
  | 'PackageCheck';

export const MEDIA_ASSETS = {
  heroPoster: {
    src: '/images/hero-poster.jpg',
    alt: '',
    objectPosition: 'object-center',
    width: 1376,
    height: 768,
  },
  heroWarehouse: {
    src: '/images/hero_sugar_1797745286198.jpg',
    alt: 'Open off-white woven commercial sugar sack filled with white granulated sugar inside a wholesale warehouse in Karnal, Haryana',
    objectPosition: 'object-center',
    width: 1376,
    height: 768,
  },
  aboutWarehouse: {
    src: '/images/about_warehouse_1797745284796.jpg',
    alt: 'Palletized rows of white woven wholesale sugar sacks inside a commercial storage warehouse',
    objectPosition: 'object-center',
    width: 1200,
    height: 896,
  },
  wholesaleSugar: {
    src: '/images/wholesale_sugar_1797745285949.jpg',
    alt: 'Close-up of white granulated sugar crystals supplied in bulk wholesale volumes by Mohan Traders',
    objectPosition: 'object-center',
    width: 1264,
    height: 848,
  },
  bulkSupply: {
    src: '/images/bulk_supply_1797745286454.jpg',
    alt: 'Stacked white commercial sugar sacks prepared for industrial and institutional bulk sugar supply',
    objectPosition: 'object-center',
    width: 1264,
    height: 848,
  },
  freightLogistics: {
    src: '/images/sugar_logistics_1797745286546.jpg',
    alt: 'Cargo truck positioned at a wholesale sugar warehouse dock for truckload dispatch coordination',
    objectPosition: 'object-center',
    width: 1264,
    height: 848,
  },
  sugarProcurement: {
    src: '/images/sugar_procurement_1797745287014.jpg',
    alt: 'North Indian sugar mill facility and truck dispatch yard supporting mill-based sugar procurement',
    objectPosition: 'object-center',
    width: 1376,
    height: 768,
  },
} as const;

export const HOME_SERVICES: ReadonlyArray<{
  id: string;
  icon: FeatureIconName;
  title: string;
  description: string;
  href: string;
  image: (typeof MEDIA_ASSETS)[keyof typeof MEDIA_ASSETS];
}> = [
  {
    id: 'wholesale-sugar-trading',
    icon: 'Store',
    title: 'Wholesale Sugar Trading',
    description:
      'Direct B2B sugar trading for wholesale buyers, distributors and commercial traders.',
    href: '/sugar-trading-supply#wholesale-sugar-trading',
    image: MEDIA_ASSETS.wholesaleSugar,
  },
  {
    id: 'bulk-sugar-supply',
    icon: 'Factory',
    title: 'Industrial & Bulk Supply',
    description:
      'Coordinated bulk procurement for food manufacturers, beverage units and institutions.',
    href: '/sugar-trading-supply#bulk-sugar-supply',
    image: MEDIA_ASSETS.bulkSupply,
  },
  {
    id: 'dispatch-logistics',
    icon: 'Truck',
    title: 'Procurement & Logistics',
    description:
      'Mill-based sourcing, truckload orders and dispatch coordination through to delivery.',
    href: '/sugar-trading-supply#dispatch-logistics',
    image: MEDIA_ASSETS.freightLogistics,
  },
] as const;

export const WHY_CHOOSE_BENEFITS: ReadonlyArray<{
  icon: FeatureIconName;
  title: string;
  description: string;
}> = [
  {
    icon: 'Target',
    title: 'Dedicated Sugar Desk',
    description:
      'We deal exclusively in sugar, so market tracking and trade execution stay focused on one commodity.',
  },
  {
    icon: 'Boxes',
    title: 'Bulk Order Capability',
    description:
      'Structured handling for truckload purchases, industrial consumption and institutional demand.',
  },
  {
    icon: 'Factory',
    title: 'Mill-Based Sourcing',
    description:
      'Direct coordination with sugar mills and established commercial suppliers.',
  },
  {
    icon: 'Truck',
    title: 'Dispatch Coordination',
    description:
      'Clear scheduling and transport follow-up from loading readiness to buyer destination.',
  },
  {
    icon: 'Handshake',
    title: 'Long-Term Relationships',
    description:
      'Plain, dependable dealings built to support repeat commercial business year after year.',
  },
  {
    icon: 'MapPin',
    title: 'Karnal-Based Desk',
    description:
      'Our trading desk operates from Karnal, Haryana, and every enquiry gets a direct commercial reply.',
  },
] as const;

export const INDUSTRIES_SERVED: ReadonlyArray<{
  icon: FeatureIconName;
  title: string;
  description: string;
}> = [
  {
    icon: 'Package',
    title: 'Food Manufacturers',
    description: 'Regular bulk sugar supply aligned with production schedules.',
  },
  {
    icon: 'GlassWater',
    title: 'Beverage Manufacturers',
    description: 'Consistent procurement coordination for bottling and processing plants.',
  },
  {
    icon: 'Factory',
    title: 'Industrial Sugar Buyers',
    description: 'Truckload sugar orders structured for industrial operations.',
  },
  {
    icon: 'Building2',
    title: 'Institutional Purchasers',
    description: 'Wholesale supply for large institutional procurement desks.',
  },
  {
    icon: 'Store',
    title: 'Wholesale Sugar Buyers',
    description: 'Direct B2B trading for merchants and commercial distributors.',
  },
  {
    icon: 'Boxes',
    title: 'Bulk Commodity Buyers',
    description: 'High-volume sugar trade coordination and dispatch follow-up.',
  },
] as const;

export const BUSINESS_PROCESS_STEPS: ReadonlyArray<{
  step: string;
  icon: FeatureIconName;
  title: string;
  description: string;
}> = [
  {
    step: 'requirement',
    icon: 'MessageCircle',
    title: 'Requirement Discussion',
    description:
      'Share your approximate quantity (MT), delivery city and expected schedule.',
  },
  {
    step: 'sourcing',
    icon: 'Warehouse',
    title: 'Mill-Based Sourcing',
    description:
      'We check current availability across our sugar mill and supplier network.',
  },
  {
    step: 'terms',
    icon: 'Scale',
    title: 'Commercial Terms',
    description:
      'Clear rate discussions, loading schedule and trade terms agreed upfront.',
  },
  {
    step: 'confirmation',
    icon: 'FileCheck',
    title: 'Order Confirmation',
    description:
      'Documentation finalised and bulk transaction confirmed between both parties.',
  },
  {
    step: 'dispatch',
    icon: 'Truck',
    title: 'Dispatch & Delivery',
    description:
      'Truckload loading and transit coordination communicated until completion.',
  },
] as const;

export const FAQ_ITEMS = [
  {
    question: 'How do I enquire about current bulk sugar rates?',
    answer:
      `Submit an enquiry using the "Enquire for Bulk Rates" button, send us a message on WhatsApp, or call ${BUSINESS.contact.primaryPhoneDisplay} or ${BUSINESS.contact.altPhoneDisplay} during business hours.`,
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
      `Our office is at ${BUSINESS.address.full}. You can reach us at ${BUSINESS.contact.primaryPhoneDisplay}, ${BUSINESS.contact.altPhoneDisplay}, or ${BUSINESS.contact.email}.`,
  },
] as const;
