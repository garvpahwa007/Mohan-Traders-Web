/**
 * Shared enquiry definitions: the enquiry types and the validation rules used
 * by BOTH the browser form and the server.
 *
 * The server is authoritative: it validates every request with
 * `enquirySchema` again, regardless of what the browser checked.
 *
 * Rules for this file: no browser-only or Node-only imports.
 */
import { z } from 'zod';

export const ENQUIRY_TYPES = [
  'Wholesale Sugar Purchase',
  'Bulk Sugar Requirement',
  'Industrial Sugar Supply',
  'Institutional Procurement',
  'Sugar Mill / Supplier Enquiry',
  'Other Business Enquiry',
] as const;

export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

/** Default enquiry type used when a page does not choose one. */
export const DEFAULT_ENQUIRY_TYPE: EnquiryType = 'Bulk Sugar Requirement';

/** Name of the hidden honeypot field. Real visitors never fill it. */
export const HONEYPOT_FIELD = 'websiteUrl';

/** Accepted mobile/telephone format: optional +, digits, spaces, brackets, hyphens. */
export const PHONE_PATTERN = /^[+]?[\d\s()-]{8,18}$/;

/**
 * Field rules shared by the browser form and the server.
 * Customer-facing messages live here so both sides show the same wording.
 */
export const enquiryFieldsSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(100, 'Name must be 100 characters or fewer.'),
  companyName: z
    .string()
    .trim()
    .min(2, 'Please enter your company or organisation name.')
    .max(150, 'Company name must be 150 characters or fewer.'),
  mobileNumber: z
    .string()
    .trim()
    .regex(PHONE_PATTERN, 'Please enter a valid business mobile or telephone number.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(150, 'Email must be 150 characters or fewer.')
    .optional()
    .or(z.literal('')),
  enquiryType: z.enum(ENQUIRY_TYPES, {
    message: 'Please select an enquiry type.',
  }),
  quantityMt: z
    .string()
    .trim()
    .max(40, 'Quantity description is too long.')
    .optional()
    .or(z.literal('')),
  deliveryLocation: z
    .string()
    .trim()
    .max(120, 'Delivery location must be 120 characters or fewer.')
    .optional()
    .or(z.literal('')),
  message: z
    .string()
    .trim()
    .max(1500, 'Message must be 1500 characters or fewer.')
    .optional()
    .or(z.literal('')),
  privacyAccepted: z.boolean().refine((val) => val === true, {
    message: 'Please acknowledge the Privacy Policy before submitting.',
  }),
  turnstileToken: z.string().trim().max(4096).optional().or(z.literal('')),
});

/** What the server accepts (the honeypot is checked separately, before this). */
export const enquirySchema = enquiryFieldsSchema;

/** What the browser form holds: the shared fields plus the honeypot. */
export const enquiryFormSchema = enquiryFieldsSchema.extend({
  [HONEYPOT_FIELD]: z.string().max(0).optional().or(z.literal('')),
});

export type EnquiryData = z.infer<typeof enquirySchema>;
export type EnquiryFormValues = z.infer<typeof enquiryFormSchema>;
