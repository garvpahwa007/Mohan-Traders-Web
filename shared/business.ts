/**
 * Single source of truth for PUBLIC business information.
 *
 * Used by the browser app (header, footer, contact page, WhatsApp links,
 * structured data) and by the server (SEO head, prerendered HTML, enquiry
 * emails and error messages).
 *
 * Rules for this file:
 * - Public values only. Never put API keys, SMTP passwords, tokens or private
 *   recipient overrides here. Those live in environment variables on the server.
 * - No browser-only or Node-only APIs, so both sides can import it.
 * - Change a business detail HERE and it updates everywhere. Display formats,
 *   tel:/mailto:/WhatsApp links and map URLs are derived below, not retyped.
 * - Import with relative paths in code the server uses, and with the "@shared"
 *   alias in browser-only code (see docs/DEVELOPER_HANDOVER.md).
 */

// ---------------------------------------------------------------------------
// Editable values (owner-facing). Keep the exact existing wording and numbers.
// ---------------------------------------------------------------------------

const PRIMARY_PHONE_E164 = '+919050150350';
const ALT_PHONE_E164 = '+919255408855';

const FULL_ADDRESS = 'Gur Mandi Road, Chaura Bazar, Karnal, Haryana 132001, India';

const ADDRESS = {
  line1: 'Gur Mandi Road, Chaura Bazar',
  city: 'Karnal',
  state: 'Haryana',
  postalCode: '132001',
  country: 'India',
  countryCode: 'IN',
  latitude: 29.6842718,
  longitude: 76.9893668,
} as const;

/** Verified Google Maps place for Mohan Traders (opens the place with directions). */
const GOOGLE_MAPS_PLACE_URL =
  'https://www.google.com/maps/place/Mohan+Traders/@29.6839597,76.9887173,239m/data=!3m1!1e3!4m15!1m8!3m7!1s0x390e7017b369a263:0x7489bb76a324359a!2sGur+Mandi+Rd,+Chaura+Bazar+New,+Karnal,+Haryana+132001,+India!3b1!8m2!3d29.6844333!4d76.9893106!16s%2Fg%2F11jh3gbwbz!3m5!1s0x390e71004d57b6db:0x9fae699483474538!8m2!3d29.6842718!4d76.9893668!16s%2Fg%2F11z_flxzgg?hl=en-US&entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D';

export const BUSINESS = {
  name: 'Mohan Traders',
  legalDescriptor: 'Sugar Trading & Institutional Supply',
  tagline: 'Building Trust Through Trade for Over 40 Years.',
  experienceYears: 40,
  experienceBadge: '40+',

  /** Organization description used in structured data (schema.org). */
  organizationDescription:
    'Wholesale sugar trading house specialising in bulk sugar procurement, industrial sugar supply, and institutional sugar supply from Karnal, Haryana.',
  /** LocalBusiness description used in structured data (schema.org). */
  localBusinessDescription:
    'Karnal-based B2B sugar trading house offering wholesale sugar trading, bulk procurement, mill-based sourcing, and institutional supply.',

  address: {
    placeName: 'Mohan Traders',
    line1: ADDRESS.line1,
    city: ADDRESS.city,
    state: ADDRESS.state,
    postalCode: ADDRESS.postalCode,
    country: ADDRESS.country,
    countryCode: ADDRESS.countryCode,
    latitude: ADDRESS.latitude,
    longitude: ADDRESS.longitude,
    /** Human-readable full address (used in footer and contact copy). */
    full: FULL_ADDRESS,
    /** Short form for compact labels, e.g. map titles. */
    short: `${ADDRESS.line1}, ${ADDRESS.city}`,
  },

  contact: {
    primaryPhoneE164: PRIMARY_PHONE_E164,
    primaryPhoneDisplay: formatIndianPhone(PRIMARY_PHONE_E164),
    primaryPhoneHref: telHref(PRIMARY_PHONE_E164),
    altPhoneE164: ALT_PHONE_E164,
    altPhoneDisplay: formatIndianPhone(ALT_PHONE_E164),
    altPhoneHref: telHref(ALT_PHONE_E164),
    /** WhatsApp number as digits only, with country code (wa.me format). */
    whatsappNumber: digitsOnly(PRIMARY_PHONE_E164),
    /** Public business email. Enquiries are delivered to this address by default. */
    email: 'mohantraderskarnal@gmail.com',
    emailHref: 'mailto:mohantraderskarnal@gmail.com',
    /** Google Maps embed (iframe) URL, centred on the verified coordinates. */
    mapsEmbedUrl: `https://maps.google.com/maps?q=${ADDRESS.latitude},${ADDRESS.longitude}&z=17&output=embed`,
    /** Google Maps place link (verified Mohan Traders listing). */
    mapsDirectionsUrl: GOOGLE_MAPS_PLACE_URL,
  },
} as const;

/** Social-sharing image metadata (served from public/). */
export const SOCIAL_IMAGE = {
  path: '/og-mohan-traders.jpg',
  width: 1200,
  height: 630,
  alt: 'Mohan Traders — Wholesale sugar sack inside a Karnal commercial warehouse',
} as const;

// ---------------------------------------------------------------------------
// Formatting helpers (pure functions, safe in browser and server).
// ---------------------------------------------------------------------------

/** Keeps only 0-9. */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * "+919050150350" -> "+91 9050150350".
 * Only handles numbers that start with +91; anything else is returned unchanged,
 * so international formats are never mangled.
 */
export function formatIndianPhone(e164: string): string {
  return e164.startsWith('+91') && e164.length === 13
    ? `+91 ${e164.slice(3)}`
    : e164;
}

/** "+919050150350" -> "tel:+919050150350". */
export function telHref(e164: string): string {
  return `tel:${e164}`;
}

// ---------------------------------------------------------------------------
// WhatsApp
// ---------------------------------------------------------------------------

export interface WhatsAppEnquiryDetails {
  companyName?: string;
  quantityMt?: string;
  deliveryLocation?: string;
  expectedDate?: string;
}

/**
 * Builds the prefilled wa.me link used everywhere the site offers WhatsApp.
 * The message wording is customer-facing; keep it stable.
 */
export function buildWhatsAppUrl(details?: WhatsAppEnquiryDetails): string {
  const company = details?.companyName?.trim() || '';
  const quantity = details?.quantityMt?.trim() || '';
  const location = details?.deliveryLocation?.trim() || '';
  const expectedDate = details?.expectedDate?.trim() || '';

  const text = [
    `Hello ${BUSINESS.name},`,
    '',
    'I would like to enquire about bulk sugar supply and current business rates.',
    '',
    `Company Name: ${company}`,
    `Quantity Required (MT): ${quantity}`,
    `Delivery Location: ${location}`,
    `Expected Delivery Date: ${expectedDate}`,
    '',
    'Please share the relevant details.',
  ].join('\n');

  return `https://wa.me/${BUSINESS.contact.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
