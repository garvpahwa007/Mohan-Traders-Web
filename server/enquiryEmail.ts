import { BUSINESS } from '../shared/business.ts';
import crypto from 'node:crypto';

export interface EnquiryRecord {
  reference: string;
  submittedAt: Date;
  fullName: string;
  companyName: string;
  mobileNumber: string;
  email?: string;
  enquiryType: string;
  quantityMt?: string;
  deliveryLocation?: string;
  message?: string;
}

export interface BuiltEnquiryEmail {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

const BRAND = {
  forest: '#103D30',
  gold: '#C5A46D',
  text: '#222C27',
  muted: '#68716D',
  border: '#E1E6E2',
  panel: '#F8F8F4',
};

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Removes control characters (keeps newlines) and trims. Used for every displayed value. */
function cleanText(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

/** Single-line value for subjects and headers. */
function singleLine(value: string): string {
  return cleanText(value).replace(/[\r\n]+/g, ' ');
}

/** Returns a reference such as MT-20261220-A1B2C3. It is not stored anywhere. */
export function generateEnquiryReference(now: Date): string {
  const datePart = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(now)
    .replaceAll('-', '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MT-${datePart}-${randomPart}`;
}

/**
 * Converts an Indian mobile number to digits with country code 91. Returns null when unclear.
 * Indian mobile numbers are 10 digits starting with 6 to 9. Anything else gets no call or
 * WhatsApp link, and the email still shows the number as entered.
 */
export function toWhatsAppDigits(mobile: string): string | null {
  const digits = mobile.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]/.test(digits.slice(2))) {
    return digits;
  }
  return null;
}

function formatIst(date: Date): { date: string; time: string } {
  return {
    date: new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
    }).format(date),
    time: new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      timeStyle: 'medium',
    }).format(date),
  };
}

export function buildEnquiryEmail(record: EnquiryRecord): BuiltEnquiryEmail {
  const ist = formatIst(record.submittedAt);
  const enquiryType = singleLine(record.enquiryType);
  const fullName = cleanText(record.fullName);
  const companyName = cleanText(record.companyName);
  const mobile = cleanText(record.mobileNumber);
  const email = record.email ? cleanText(record.email) : '';
  const location = record.deliveryLocation ? cleanText(record.deliveryLocation) : '';
  const requirement = record.quantityMt ? cleanText(record.quantityMt) : '';
  const message = record.message ? cleanText(record.message) : '';

  const whatsappDigits = toWhatsAppDigits(mobile);

  const subject = `New Business Enquiry | ${BUSINESS.name} | ${enquiryType}`;

  // Each section lists only fields that were provided.
  const customerRows: Array<[string, string]> = [
    ['Customer Name', fullName],
    ['Company Name', companyName],
    ['Phone Number', mobile],
  ];
  if (email) customerRows.push(['Email Address', email]);
  if (location) customerRows.push(['City/Location', location]);

  const enquiryRows: Array<[string, string]> = [['Enquiry Type', enquiryType]];
  if (requirement) enquiryRows.push(['Requirement', requirement]);

  const headerRows: Array<[string, string]> = [
    ['Enquiry Reference', record.reference],
    ['Submission Date', ist.date],
    ['Submission Time (IST)', ist.time],
  ];

  // Contact options use only validated values: a provided email, and phone digits.
  const contactRows: Array<{ label: string; display: string; href: string }> = [];
  if (email) {
    contactRows.push({ label: 'Reply by Email', display: email, href: `mailto:${email}` });
  }
  if (whatsappDigits) {
    contactRows.push({
      label: 'Call Customer',
      display: mobile,
      href: `tel:+${whatsappDigits}`,
    });
    contactRows.push({
      label: 'WhatsApp Customer',
      display: `+${whatsappDigits}`,
      href: `https://wa.me/${whatsappDigits}`,
    });
  }

  const text = [
    'MOHAN TRADERS',
    'New Business Enquiry',
    '',
    ...headerRows.map(([label, value]) => `${label}: ${value}`),
    '',
    'CUSTOMER DETAILS',
    ...customerRows.map(([label, value]) => `${label}: ${value}`),
    '',
    'ENQUIRY DETAILS',
    ...enquiryRows.map(([label, value]) => `${label}: ${value}`),
    'Message:',
    message || 'No additional message provided.',
    '',
    'CONTACT CUSTOMER',
    ...(contactRows.length > 0
      ? contactRows.map((row) => `${row.label}: ${row.display}`)
      : ['No valid contact option could be generated. Use the phone number above.']),
    '',
    `This email was generated by the ${BUSINESS.name} website enquiry form.`,
  ].join('\n');

  const rowHtml = (label: string, valueHtml: string) =>
    `<tr>
      <td style="padding:8px 12px 8px 0;width:38%;color:${BRAND.muted};font-size:13px;vertical-align:top;border-bottom:1px solid ${BRAND.border};">${escapeHtml(label)}</td>
      <td style="padding:8px 0;font-size:14px;font-weight:600;color:${BRAND.text};vertical-align:top;border-bottom:1px solid ${BRAND.border};word-break:break-word;">${valueHtml}</td>
    </tr>`;

  const sectionHeading = (title: string) =>
    `<p style="margin:24px 0 8px;font-size:11px;font-weight:700;letter-spacing:1.4px;color:${BRAND.muted};text-transform:uppercase;">${escapeHtml(title)}</p>`;

  const table = (rows: string) =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${rows}</table>`;

  const contactHtml = contactRows.length
    ? contactRows
        .map(
          (row) =>
            `<p style="margin:0 0 8px;font-size:14px;"><span style="color:${BRAND.muted};">${escapeHtml(row.label)}:</span> <a href="${escapeHtml(row.href)}" style="color:${BRAND.forest};font-weight:600;">${escapeHtml(row.display)}</a></p>`
        )
        .join('')
    : `<p style="margin:0;font-size:14px;color:${BRAND.muted};">No valid contact option could be generated. Use the phone number above.</p>`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:16px;background-color:${BRAND.panel};font-family:Arial,Helvetica,sans-serif;color:${BRAND.text};">
  <div style="max-width:620px;margin:0 auto;background-color:#FFFFFF;border:1px solid ${BRAND.border};border-radius:6px;overflow:hidden;">
    <div style="background-color:${BRAND.forest};color:#FFFFFF;padding:20px 24px;">
      <p style="margin:0;font-size:11px;letter-spacing:1.6px;color:${BRAND.gold};text-transform:uppercase;">${escapeHtml(BUSINESS.name)}</p>
      <h1 style="margin:6px 0 0;font-size:20px;font-weight:700;">New Business Enquiry</h1>
    </div>
    <div style="padding:8px 24px 24px;">
      ${table(headerRows.map(([label, value]) => rowHtml(label, escapeHtml(value))).join(''))}

      ${sectionHeading('Customer Details')}
      ${table(customerRows.map(([label, value]) => rowHtml(label, escapeHtml(value))).join(''))}

      ${sectionHeading('Enquiry Details')}
      ${table(enquiryRows.map(([label, value]) => rowHtml(label, escapeHtml(value))).join(''))}
      <p style="margin:12px 0 6px;font-size:13px;color:${BRAND.muted};">Message</p>
      <div style="padding:14px;background-color:${BRAND.panel};border:1px solid ${BRAND.border};border-radius:4px;">
        <p style="margin:0;white-space:pre-wrap;line-height:1.55;font-size:14px;">${escapeHtml(message || 'No additional message provided.')}</p>
      </div>

      ${sectionHeading('Contact Customer')}
      ${contactHtml}
    </div>
  </div>
</body>
</html>`;

  return {
    subject,
    text,
    html,
    replyTo: email || undefined,
  };
}
