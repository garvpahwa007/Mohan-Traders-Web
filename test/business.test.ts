/**
 * Shared business configuration: values, formats and links.
 * The expected strings below are the exact values published before Phase 4.
 * If one of these assertions fails, a public business detail changed.
 */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BUSINESS,
  buildWhatsAppUrl,
  digitsOnly,
  formatIndianPhone,
  telHref,
} from '../shared/business.ts';

describe('shared business configuration', () => {
  test('primary and alternative phone formats match the published values', () => {
    assert.equal(BUSINESS.contact.primaryPhoneDisplay, '+91 9050150350');
    assert.equal(BUSINESS.contact.primaryPhoneHref, 'tel:+919050150350');
    assert.equal(BUSINESS.contact.altPhoneDisplay, '+91 9255408855');
    assert.equal(BUSINESS.contact.altPhoneHref, 'tel:+919255408855');
  });

  test('WhatsApp number is digits only with country code', () => {
    assert.equal(BUSINESS.contact.whatsappNumber, '919050150350');
    assert.match(BUSINESS.contact.whatsappNumber, /^\d+$/);
  });

  test('public email and mailto link', () => {
    assert.equal(BUSINESS.contact.email, 'mohantraderskarnal@gmail.com');
    assert.equal(BUSINESS.contact.emailHref, 'mailto:mohantraderskarnal@gmail.com');
  });

  test('address values and display formats', () => {
    assert.equal(BUSINESS.address.full, 'Gur Mandi Road, Chaura Bazar, Karnal, Haryana 132001, India');
    assert.equal(BUSINESS.address.short, 'Gur Mandi Road, Chaura Bazar, Karnal');
    assert.equal(BUSINESS.address.countryCode, 'IN');
  });

  test('Google Maps links point at the verified Mohan Traders location', () => {
    assert.equal(
      BUSINESS.contact.mapsEmbedUrl,
      'https://maps.google.com/maps?q=29.6842718,76.9893668&z=17&output=embed'
    );
    assert.ok(
      BUSINESS.contact.mapsDirectionsUrl.startsWith(
        'https://www.google.com/maps/place/Mohan+Traders/@29.6839597,76.9887173'
      )
    );
    assert.equal(BUSINESS.address.postalCode, '132001');
    assert.equal(BUSINESS.address.latitude, 29.6842718);
    assert.equal(BUSINESS.address.longitude, 76.9893668);
  });

  test('experience claims are unchanged', () => {
    assert.equal(BUSINESS.experienceYears, 40);
    assert.equal(BUSINESS.experienceBadge, '40+');
    assert.equal(BUSINESS.tagline, 'Building Trust Through Trade for Over 40 Years.');
  });

  test('formatIndianPhone leaves non-Indian numbers unchanged', () => {
    assert.equal(formatIndianPhone('+447700900123'), '+447700900123');
    assert.equal(formatIndianPhone('+919050150350'), '+91 9050150350');
  });

  test('telHref and digitsOnly', () => {
    assert.equal(telHref('+919050150350'), 'tel:+919050150350');
    assert.equal(digitsOnly('+91 (905) 015-0350'), '919050150350');
  });

  test('default WhatsApp link keeps the number and the prefilled message', () => {
    const text = [
      'Hello Mohan Traders,',
      '',
      'I would like to enquire about bulk sugar supply and current business rates.',
      '',
      'Company Name: ',
      'Quantity Required (MT): ',
      'Delivery Location: ',
      'Expected Delivery Date: ',
      '',
      'Please share the relevant details.',
    ].join('\n');
    assert.equal(
      buildWhatsAppUrl(),
      `https://wa.me/919050150350?text=${encodeURIComponent(text)}`
    );
  });

  test('WhatsApp link includes trimmed enquiry details', () => {
    const url = buildWhatsAppUrl({ companyName: ' Acme ', quantityMt: '25 MT' });
    assert.match(url, /^https:\/\/wa\.me\/919050150350\?text=/);
    assert.ok(decodeURIComponent(url).includes('Company Name: Acme'));
    assert.ok(decodeURIComponent(url).includes('Quantity Required (MT): 25 MT'));
  });
});
