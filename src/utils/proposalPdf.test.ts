import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProposalPdf, toPdfText } from './proposalPdf';

test('toPdfText strips hyphens and dashes while normalizing punctuation', () => {
  assert.equal(toPdfText('Gulshan-e-Iqbal — 90-minute work policy'), 'Gulshan e Iqbal 90 minute work policy');
  assert.equal(toPdfText('Discover → Visit'), 'Discover to Visit');
});

test('buildProposalPdf embeds Rex Media PNG logo, 8 chapters, PKR 400,000 retainer, and clickable hyperlinks', () => {
  const generated = buildProposalPdf({
    proposalUrl: 'https://pitch.rexmedia.ae/greenhouse',
  });

  assert.equal(generated.filename, 'The_Greenhouse_Coffee_x_Rex_Media_Growth_Proposal.pdf');
  assert.equal(generated.pageCount, 10, `Expected exactly 10 balanced pages, got ${generated.pageCount}`);

  const rawPdf = generated.doc.output();

  // Verify embedded PNG image XObject for transparent Rex Media logo
  assert.ok(rawPdf.includes('/Subtype /Image'), 'PDF should embed Rex Media logo image');

  // Extract PDF text runs and normalize whitespace to verify wrapped headings accurately
  const extractedText = [...rawPdf.matchAll(/\(([^()]*)\)\s*Tj/g)]
    .map((m) => m[1])
    .join(' ')
    .replace(/\s+/g, ' ');

  // Verify exact Chapter 01 headline, Chapter 08 required heading, and PKR 400,000 retainer
  assert.ok(
    extractedText.includes('Great Coffee and Spacious Seating. So Why Are Weekday Tables Still Empty?'),
    'Expected updated Chapter 01 headline in PDF text'
  );
  assert.ok(
    extractedText.includes('YOUR COMPLETE GROWTH ENGINE. ONE CLEAR MONTHLY INVESTMENT.'),
    `Expected Chapter 08 headline in PDF text`
  );
  assert.ok(extractedText.includes('PKR 400,000'));
  assert.ok(!extractedText.includes('PKR 350,000'), 'Old PKR 350,000 pricing must not remain in PDF');
  assert.ok(extractedText.includes('Custom quotation required.'));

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
