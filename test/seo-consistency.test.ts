/**
 * SEO and structured data: one source, route-specific metadata, no drift.
 */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  PAGE_SEO,
  SITEMAP_PATHS,
  buildJsonLdGraph,
  getSeoForPath,
  normalizeBaseUrl,
} from '../src/config/seo.ts';
import { FAQ_ITEMS } from '../src/config/siteContent.ts';
import { BUSINESS } from '../shared/business.ts';

const BASE = 'https://www.example.com';
const indexHtml = readFileSync(fileURLToPath(new URL('../index.html', import.meta.url)), 'utf8');

function graphOf(path: string): Array<Record<string, unknown>> {
  const json = buildJsonLdGraph(BASE, PAGE_SEO[path]) as { '@graph': Array<Record<string, unknown>> };
  return json['@graph'];
}

describe('SEO configuration', () => {
  test('home page title and description are the published values', () => {
    assert.equal(PAGE_SEO['/'].title, 'Mohan Traders | Sugar Wholesalers in Karnal, Haryana');
    assert.equal(
      PAGE_SEO['/'].description,
      'Sugar wholesalers in Karnal with 40+ years of experience. Bulk sugar suppliers in Haryana for wholesale trading, mill-based sourcing, and institutional supply.'
    );
  });

  test('static index.html fallback matches the home page metadata', () => {
    assert.ok(indexHtml.includes(`<title>${PAGE_SEO['/'].title}</title>`));
    assert.ok(indexHtml.includes(`content="${PAGE_SEO['/'].description}"`));
  });

  test('thank-you and 404 pages are noindex and not in the sitemap', () => {
    assert.equal(getSeoForPath('/thank-you').robots, 'noindex, nofollow');
    assert.equal(getSeoForPath('/no-such-page').robots, 'noindex, nofollow');
    assert.equal(getSeoForPath('/no-such-page').path, '/404');
    assert.ok(!SITEMAP_PATHS.includes('/thank-you'));
    assert.ok(SITEMAP_PATHS.includes('/privacy-policy'));
  });

  test('every indexable route is in the sitemap and has a unique title', () => {
    const indexable = Object.values(PAGE_SEO).filter((p) => p.robots.startsWith('index'));
    for (const page of indexable) assert.ok(SITEMAP_PATHS.includes(page.path), page.path);
    const titles = Object.values(PAGE_SEO).map((p) => p.title);
    assert.equal(new Set(titles).size, titles.length);
  });

  test('trailing slashes resolve to the same route', () => {
    assert.equal(getSeoForPath('/about-us/').path, '/about-us');
  });

  test('canonical and breadcrumb URLs use the trusted origin', () => {
    const breadcrumb = graphOf('/about-us').find((n) => n['@type'] === 'BreadcrumbList') as {
      itemListElement: Array<{ item: string }>;
    };
    assert.equal(breadcrumb.itemListElement[1].item, `${BASE}/about-us`);
  });

  test('base URL normalisation rejects non-http schemes', () => {
    assert.equal(normalizeBaseUrl('https://www.example.com/'), 'https://www.example.com');
    assert.equal(normalizeBaseUrl('javascript:alert(1)'), null);
    assert.equal(normalizeBaseUrl(''), null);
  });

  test('FAQ structured data appears only on home and sugar trading pages', () => {
    const has = (path: string) => graphOf(path).some((n) => n['@type'] === 'FAQPage');
    assert.equal(has('/'), true);
    assert.equal(has('/sugar-trading-supply'), true);
    assert.equal(has('/about-us'), false);
  });

  test('FAQ structured data uses exactly the same questions and answers as the page', () => {
    const faq = graphOf('/').find((n) => n['@type'] === 'FAQPage') as {
      mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }>;
    };
    assert.equal(faq.mainEntity.length, FAQ_ITEMS.length);
    FAQ_ITEMS.forEach((item, i) => {
      assert.equal(faq.mainEntity[i].name, item.question);
      assert.equal(faq.mainEntity[i].acceptedAnswer.text, item.answer);
    });
  });

  test('organization and local business data come from the shared business values', () => {
    const org = graphOf('/').find((n) => n['@type'] === 'Organization') as Record<string, unknown>;
    const local = graphOf('/').find((n) => n['@type'] === 'LocalBusiness') as Record<string, unknown>;
    assert.equal(org.telephone, BUSINESS.contact.primaryPhoneDisplay);
    assert.deepEqual(local.telephone, [BUSINESS.contact.primaryPhoneDisplay, BUSINESS.contact.altPhoneDisplay]);
    assert.equal(local.email, BUSINESS.contact.email);
    assert.equal((local.address as { addressLocality: string }).addressLocality, 'Karnal');
  });

  test('FAQ answers contain the published phone numbers', () => {
    assert.ok(FAQ_ITEMS[0].answer.includes('+91 9050150350 or +91 9255408855'));
    assert.ok(FAQ_ITEMS[5].answer.endsWith('or mohantraderskarnal@gmail.com.'));
  });
});
