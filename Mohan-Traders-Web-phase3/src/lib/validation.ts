import { z } from 'zod';
import { BUSINESS_INFO, ENQUIRY_TYPES } from '@/config/siteContent';

export const enquirySchema = z.object({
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
    .regex(
      /^[+]?[\d\s()-]{8,18}$/,
      'Please enter a valid business mobile or telephone number.'
    ),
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
  websiteUrl: z.string().max(0).optional().or(z.literal('')),
  turnstileToken: z.string().trim().max(4096).optional().or(z.literal('')),
});

export type EnquiryFormValues = z.infer<typeof enquirySchema>;

export function buildWhatsAppUrl(details?: {
  companyName?: string;
  quantityMt?: string;
  deliveryLocation?: string;
  expectedDate?: string;
}): string {
  const company = details?.companyName?.trim() || '';
  const quantity = details?.quantityMt?.trim() || '';
  const location = details?.deliveryLocation?.trim() || '';
  const expectedDate = details?.expectedDate?.trim() || '';

  const text = [
    'Hello Mohan Traders,',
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

  return `https://wa.me/${BUSINESS_INFO.contact.whatsappNumber}?text=${encodeURIComponent(
    text
  )}`;
}
