import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProposalPdf, toPdfText } from './proposalPdf';

test('toPdfText strips hyphens, underscores, dashes, and non Latin emojis while normalizing punctuation', () => {
  assert.equal(toPdfText('Gulshan-e-Iqbal — 90_minute work policy'), 'Gulshan e Iqbal 90 minute work policy');
  assert.equal(toPdfText('Discover → Visit 🌿'), 'Discover to Visit');
});

test('buildProposalPdf embeds Rex Media PNG logo, 8 chapters, PKR 350,000 retainer, 4 month calendar addendum, and clickable hyperlinks', () => {
  const generated = buildProposalPdf({
    proposalUrl: 'https://pitch.rexmedia.ae/greenhouse',
  });

  assert.equal(generated.filename, 'The_Greenhouse_Coffee_x_Rex_Media_Growth_Proposal.pdf');
  assert.ok(
    generated.pageCount >= 16 && generated.pageCount <= 30,
    `Expected balanced multi page PDF including 4 month calendar addendum, got ${generated.pageCount}`
  );

  const rawPdf = generated.doc.output();

  // Verify embedded PNG image XObject for transparent Rex Media logo
  assert.ok(rawPdf.includes('/Subtype /Image'), 'PDF should embed Rex Media logo image');

  // Extract PDF text runs and normalize whitespace to verify wrapped headings accurately
  const extractedText = [...rawPdf.matchAll(/\(([^()]*)\)\s*Tj/g)]
    .map((m) => m[1])
    .join(' ')
    .replace(/\s+/g, ' ');

  // Verify exact Chapter 01 headline, Chapter 08 required heading, and PKR 350,000 retainer
  assert.ok(
    extractedText.includes('Great Coffee and Spacious Seating. So Why Are Weekday Tables Still Empty?'),
    'Expected updated Chapter 01 headline in PDF text'
  );
  assert.ok(
    extractedText.includes('YOUR COMPLETE GROWTH ENGINE. ONE CLEAR MONTHLY INVESTMENT.'),
    `Expected Chapter 08 headline in PDF text`
  );
  assert.ok(extractedText.includes('PKR 350,000'), 'Expected PKR 350,000 in PDF text');
  assert.ok(extractedText.includes('PKR 120,000'), 'Expected adjusted Reels allocation PKR 120,000 in PDF');
  assert.ok(extractedText.includes('PKR 50,000'), 'Expected adjusted Performance Marketing PKR 50,000 in PDF');
  assert.ok(!extractedText.includes('PKR 400,000'), 'Old PKR 400,000 pricing must not remain in PDF');
  assert.ok(extractedText.includes('Custom quotation required.'));

  // Verify 4 Month Content Calendar Addendum & Featured Jan 1 Script appear cleanly
  assert.ok(extractedText.includes('CONTENT CALENDAR ADDENDUM'), 'Expected Content Calendar Addendum in PDF');
  assert.ok(extractedText.includes('DECEMBER 2026'), 'Expected December 2026 calendar section');
  assert.ok(extractedText.includes('JANUARY 2027'), 'Expected January 2027 calendar section');
  assert.ok(extractedText.includes('FEBRUARY 2027'), 'Expected February 2027 calendar section');
  assert.ok(extractedText.includes('MARCH 2027'), 'Expected March 2027 calendar section');
  assert.ok(extractedText.includes('FEATURED LAUNCH REEL'), 'Expected Jan 1 featured launch reel script');
  assert.ok(extractedText.includes('Saved Instagram Reference'), 'Expected Saved Instagram Reference annotations');

  // Verify all 5 direct Karachi rivals appear
  assert.ok(rawPdf.includes('Coffee Wagera'));
  assert.ok(rawPdf.includes('Second Cup Coffee'));
  assert.ok(rawPdf.includes('Gloria Jeans Coffees'));
  assert.ok(rawPdf.includes('Melbrew Coffee'));
  assert.ok(rawPdf.includes('Drop Coffee'));

  // Verify clickable external hyperlinks
  assert.ok(rawPdf.includes('https://www.rexmedia.ae'));
  assert.ok(rawPdf.includes('mailto:contact@rexmedia.ae'));
  assert.ok(rawPdf.includes('https://wa.me/923102908090'));
  assert.ok(rawPdf.includes('tel:+923102908090'));
  assert.ok(!rawPdf.includes('92310290090'), 'Old phone number must not appear in PDF');
  assert.ok(rawPdf.includes('https://www.instagram.com/thegreenhouse.coffee/'));
  assert.ok(rawPdf.includes('https://thegreenhouse.pk'));
  assert.ok(rawPdf.includes('https://pitch.rexmedia.ae/greenhouse'));
});
