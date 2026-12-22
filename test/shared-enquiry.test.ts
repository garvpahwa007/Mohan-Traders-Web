/**
 * Shared enquiry types and validation rules, used by the browser form and the server.
 */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ENQUIRY_TYPE,
  ENQUIRY_TYPES,
  HONEYPOT_FIELD,
  enquiryFormSchema,
  enquirySchema,
} from '../shared/enquiry.ts';

const validValues = {
  fullName: 'Ravi Kumar',
  companyName: 'Kumar Traders',
  mobileNumber: '+91 98765 43210',
  email: '',
  enquiryType: 'Bulk Sugar Requirement',
  quantityMt: '25 MT',
  deliveryLocation: 'Karnal',
  message: '',
  privacyAccepted: true,
  turnstileToken: '',
};

describe('shared enquiry definitions', () => {
  test('the six enquiry types are unchanged and in the same order', () => {
    assert.deepEqual(ENQUIRY_TYPES, [
      'Wholesale Sugar Purchase',
      'Bulk Sugar Requirement',
      'Industrial Sugar Supply',
      'Institutional Procurement',
      'Sugar Mill / Supplier Enquiry',
      'Other Business Enquiry',
    ]);
  });

  test('default enquiry type is an existing type', () => {
    assert.ok((ENQUIRY_TYPES as readonly string[]).includes(DEFAULT_ENQUIRY_TYPE));
  });

  test('the honeypot field keeps its name', () => {
    assert.equal(HONEYPOT_FIELD, 'websiteUrl');
  });

  test('a valid enquiry passes both browser and server schemas', () => {
    assert.equal(enquiryFormSchema.safeParse(validValues).success, true);
    assert.equal(enquirySchema.safeParse(validValues).success, true);
  });

  test('the browser schema adds the honeypot but the server schema does not require it', () => {
    assert.equal(enquiryFormSchema.safeParse({ ...validValues, websiteUrl: 'spam' }).success, false);
    assert.equal(enquirySchema.safeParse({ ...validValues, websiteUrl: 'spam' }).success, true);
  });

  test('phone validation keeps the published message', () => {
    const result = enquirySchema.safeParse({ ...validValues, mobileNumber: 'abc' });
    assert.equal(result.success, false);
    assert.equal(
      result.error?.flatten().fieldErrors.mobileNumber?.[0],
      'Please enter a valid business mobile or telephone number.'
    );
  });

  test('privacy consent is still mandatory on the server', () => {
    const result = enquirySchema.safeParse({ ...validValues, privacyAccepted: false });
    assert.equal(result.success, false);
    assert.equal(
      result.error?.flatten().fieldErrors.privacyAccepted?.[0],
      'Please acknowledge the Privacy Policy before submitting.'
    );
  });

  test('length limits are unchanged', () => {
    assert.equal(enquirySchema.safeParse({ ...validValues, fullName: 'A' }).success, false);
    assert.equal(enquirySchema.safeParse({ ...validValues, fullName: 'A'.repeat(101) }).success, false);
    assert.equal(enquirySchema.safeParse({ ...validValues, message: 'x'.repeat(1501) }).success, false);
    assert.equal(enquirySchema.safeParse({ ...validValues, quantityMt: 'x'.repeat(41) }).success, false);
  });

  test('email is optional but must be valid when given', () => {
    assert.equal(enquirySchema.safeParse({ ...validValues, email: 'not-an-email' }).success, false);
    assert.equal(enquirySchema.safeParse({ ...validValues, email: 'a@b.co' }).success, true);
  });
});
