import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ACCOUNTABILITY_PILLARS,
  AUDIT_REVENUE_LEAKS,
  AUDIT_STRENGTHS_TO_PROTECT,
  CLIENT_PROFILE,
  CLIENT_RESPONSIBILITIES,
  COMPETITOR_MATRIX,
  CORE_SERVICES,
  IMMEDIATE_BUSINESS_GAINS,
  LOCAL_BUZZ_PILLARS,
  OPTIONAL_ADD_ONS,
  ORDER_GROWTH_TICKET_LINES,
  PERFORMANCE_FUNNEL_STAGES,
  PROPOSAL_CHAPTERS,
  REX_MEDIA_CONTACT,
  SEARCH_CONVERSION_PILLARS,
  SIX_MONTH_ROADMAP,
  URGENT_DELAY_COSTS,
} from '../data/greenhouseData';
import {
  buildGmailWebUrl,
  buildInquiryBody,
  buildInquirySubject,
  buildMailtoUrl,
  buildOutlookWebUrl,
  buildWhatsAppBookingUrl,
  buildZohoWebUrl,
  formatPkr,
} from './contactLinks';
import { ARCHITECTURE_TIERS } from './growthArchitecture';

const HYPHEN_OR_DASH_RE = /[-–—]/;

function collectStrings(value: unknown, trail = 'root', out: Array<{ path: string; text: string }> = []) {
  if (typeof value === 'string') {
    // Skip URLs and internal technical IDs
    const isUrl = /^https?:\/\/|^tel:|^mailto:/.test(value);
    const isId = /(^|\.)(id|mapsUrl|instagramUrl|websiteUrl|whatsappHref|phoneHref)$/.test(trail);
    if (!isUrl && !isId) {
      out.push({ path: trail, text: value });
    }
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item, idx) => collectStrings(item, `${trail}[${idx}]`, out));
    return out;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      collectStrings(v, `${trail}.${k}`, out);
    }
  }
  return out;
}

test('proposal defines exactly 8 chapters, 5 direct competitors, and PKR 350,000 monthly retainer', () => {
  assert.equal(PROPOSAL_CHAPTERS.length, 8);
  assert.equal(COMPETITOR_MATRIX.length, 5);
  assert.equal(CORE_SERVICES.length, 8);
  assert.equal(ACCOUNTABILITY_PILLARS.length, 3);
  assert.equal(CLIENT_PROFILE.confirmedMonthlyRetainerPkr, 350_000);

  const sumServices = CORE_SERVICES.reduce((sum, svc) => sum + svc.monthlyPricePkr, 0);
  assert.equal(sumServices, 350_000);
  assert.equal(formatPkr(CLIENT_PROFILE.confirmedMonthlyRetainerPkr), 'PKR 350,000');

  for (const addon of OPTIONAL_ADD_ONS) {
    assert.equal(addon.pricingLabel, 'Custom quotation required.');
  }

  assert.equal(REX_MEDIA_CONTACT.email, 'contact@rexmedia.ae');
  assert.equal(REX_MEDIA_CONTACT.phoneDisplay, '+923102908090');
  assert.equal(REX_MEDIA_CONTACT.websiteUrl, 'https://www.rexmedia.ae');
});

test('strict zero hyphen and zero dash rule holds across all user facing proposal data and messages', () => {
  const datasets = {
    CLIENT_PROFILE,
    REX_MEDIA_CONTACT,
    PROPOSAL_CHAPTERS,
    URGENT_DELAY_COSTS,
    IMMEDIATE_BUSINESS_GAINS,
    AUDIT_STRENGTHS_TO_PROTECT,
    AUDIT_REVENUE_LEAKS,
    COMPETITOR_MATRIX,
    CORE_SERVICES,
    SEARCH_CONVERSION_PILLARS,
    LOCAL_BUZZ_PILLARS,
    PERFORMANCE_FUNNEL_STAGES,
    SIX_MONTH_ROADMAP,
    ACCOUNTABILITY_PILLARS,
    OPTIONAL_ADD_ONS,
    ORDER_GROWTH_TICKET_LINES,
    CLIENT_RESPONSIBILITIES,
    ARCHITECTURE_TIERS,
  };

  const strings = collectStrings(datasets);
  const violations = strings.filter((entry) => HYPHEN_OR_DASH_RE.test(entry.text));
  assert.deepEqual(violations, [], `Found forbidden hyphens/dashes: ${JSON.stringify(violations)}`);

  const subject = buildInquirySubject('Both Branches (Maskan & Gulistan e Jauhar)');
  const body = buildInquiryBody({
    senderName: 'Owner',
    branchFocus: 'Both Branches (Maskan & Gulistan e Jauhar)',
    notes: 'Schedule kickoff review',
  });
  assert.equal(HYPHEN_OR_DASH_RE.test(subject), false, `Subject contains dash: ${subject}`);
  assert.equal(HYPHEN_OR_DASH_RE.test(body), false, `Body contains dash: ${body}`);
  assert.ok(body.includes('PKR 350,000 / month'));
  assert.ok(!body.includes('PKR 400,000'));
  assert.ok(buildWhatsAppBookingUrl(body).startsWith('https://wa.me/923102908090?text='));
});

test('index.html title and meta descriptions contain zero hyphens or dashes', () => {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  assert.ok(titleMatch, 'Missing <title> in index.html');
  assert.equal(HYPHEN_OR_DASH_RE.test(titleMatch[1]), false, `Title has dash: ${titleMatch[1]}`);

  const metaMatches = [...html.matchAll(/content="([^"]+)"/g)];
  for (const m of metaMatches) {
    // Ignore viewport content or summary_large_image
    if (m[1].includes('width=device-width') || m[1] === 'summary_large_image' || m[1] === 'website') {
      continue;
    }
    assert.equal(HYPHEN_OR_DASH_RE.test(m[1]), false, `Meta content has dash: ${m[1]}`);
  }
});

test('email inquiry links and GitHub Pages CNAME subdomain are valid', () => {
  const subject = buildInquirySubject('Both Branches (Maskan & Gulistan e Jauhar)');
  const body = buildInquiryBody({ branchFocus: 'Both Branches (Maskan & Gulistan e Jauhar)' });

  const mailto = buildMailtoUrl(subject, body);
  assert.ok(mailto.startsWith('mailto:contact@rexmedia.ae?subject='), 'mailto recipient missing');
  assert.ok(mailto.includes('&body='), 'mailto body missing');

  assert.ok(buildGmailWebUrl(subject, body).startsWith('https://mail.google.com/mail/?view=cm'));
  assert.ok(buildZohoWebUrl(subject, body).startsWith('https://mail.zoho.com/zm/#compose'));
  assert.ok(buildOutlookWebUrl(subject, body).startsWith('https://outlook.office.com/mail/deeplink/compose'));

  const cname = fs.readFileSync(path.resolve(process.cwd(), 'public/CNAME'), 'utf8').trim();
  assert.equal(cname, 'greenhouse.rexmedia.ae');
});

