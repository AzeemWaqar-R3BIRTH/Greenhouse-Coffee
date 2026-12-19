import { jsPDF } from 'jspdf';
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
  BRAND_POSITIONING_LINE,
  CALENDAR_MONTHS,
  CAMPAIGN_CALENDAR_DAYS,
  CAMPAIGN_KPI_TABLE,
  FIVE_STRATEGIC_PILLARS,
  LOCATION_INTEGRATION_MATRIX,
  MICRO_INFLUENCER_STRATEGY,
  SEASONAL_ALIGNMENT_NOTES,
} from '../data/january2027Calendar';
import { REX_LOGO_DARK_DATA_URI, REX_LOGO_LIGHT_DATA_URI } from '../data/rexLogoDataUri';
import {
  buildInquiryBody,
  buildInquirySubject,
  buildMailtoUrl,
  buildWhatsAppBookingUrl,
  formatPkr,
} from './contactLinks';

export interface ProposalPdfOptions {
  proposalUrl?: string;
}

export interface GeneratedProposalPdf {
  filename: string;
  doc: jsPDF;
  pageCount: number;
}

const PALETTE = {
  bg: [242, 239, 233] as const,
  surface: [250, 248, 244] as const,
  green: [9, 59, 50] as const,
  greenSoft: [232, 240, 237] as const,
  gold: [255, 202, 40] as const,
  bronze: [122, 82, 44] as const,
  bronzeSoft: [246, 238, 228] as const,
  alertRed: [154, 52, 18] as const,
  alertSoft: [251, 243, 236] as const,
  ink: [20, 32, 28] as const,
  muted: [74, 90, 84] as const,
  border: [208, 203, 194] as const,
};

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 15;
const CONTENT_W = PAGE_W - MARGIN * 2;
const HEADER_BOTTOM = 23;
const FOOTER_TOP = 283;
const SAFE_BOTTOM = 278;

const LOGO_RATIO = 420 / 139;

/**
 * Enforces strict zero hyphen, zero underscore, and zero dash rule across all visible prose
 * while stripping non WinAnsi emoji glyphs cleanly for built in PDF fonts.
 */
export function toPdfText(input: string): string {
  return input
    .replace(/[\u2014\u2013\u2012\u2212_-]/g, ' ')
    .replace(/\u2192/g, ' to ')
    .replace(/\u00D7/g, 'x')
    .replace(/\u00B7/g, ' · ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function buildProposalPdf(options: ProposalPdfOptions = {}): GeneratedProposalPdf {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: false,
  });

  const liveUrl =
    options.proposalUrl && options.proposalUrl.startsWith('http')
      ? options.proposalUrl
      : REX_MEDIA_CONTACT.websiteUrl;

  const bookingSubject = buildInquirySubject('Both Branches (Maskan & Gulistan e Jauhar)');
  const bookingBody = buildInquiryBody({
    branchFocus: 'Both Branches (Maskan & Gulistan e Jauhar)',
  });
  const mailtoUrl = buildMailtoUrl(bookingSubject, bookingBody);
  const whatsappUrl = buildWhatsAppBookingUrl(bookingBody);

  let y = HEADER_BOTTOM + 6;
  const chapterPages: Record<string, number> = {};

  function setFill(rgb: readonly [number, number, number]) {
    doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  }
  function setDraw(rgb: readonly [number, number, number]) {
    doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
  }
  function setInk(rgb: readonly [number, number, number]) {
    doc.setTextColor(rgb[0], rgb[1], rgb[2]);
  }

  /**
   * Computes conservative line wraps accounting for wider system sans/serif substitutes.
   */
  function splitLines(
    text: string,
    maxWidth: number,
    fontSize: number,
    font: 'helvetica' | 'times' = 'helvetica',
    style: 'normal' | 'bold' = 'normal'
  ): string[] {
    doc.setFont(font, style);
    doc.setFontSize(fontSize);
    const safeWidth = font === 'times' ? maxWidth * 0.74 : maxWidth * 0.84;
    return doc.splitTextToSize(toPdfText(text), safeWidth) as string[];
  }

  /**
   * Aligns text cleanly along the right edge without clipping under wider fallback fonts.
   */
  function drawRightText(
    text: string,
    rightX: number,
    baselineY: number,
    fontSize: number,
    style: 'normal' | 'bold' = 'bold'
  ) {
    const clean = toPdfText(text);
    doc.setFont('helvetica', style);
    doc.setFontSize(fontSize);
    const helvW = doc.getTextWidth(clean);
    const adjustedStartX = rightX - helvW * 1.10;
    doc.text(clean, adjustedStartX, baselineY);
  }

  /**
   * Draws a clickable rounded button pill with exact optical X and Y centering across PDF viewers.
   */
  function drawLinkPill(
    label: string,
    url: string,
    x: number,
    topY: number,
    w: number,
    h: number,
    bgRgb: readonly [number, number, number],
    textRgb: readonly [number, number, number],
    fontSize = 7.4
  ) {
    const clean = toPdfText(label);
    setFill(bgRgb);
    doc.roundedRect(x, topY, w, h, 2, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(fontSize);
    setInk(textRgb);

    // Compensate for system sans substitute metrics (+8% width vs built-in Helvetica AFM)
    const estimatedVisualW = doc.getTextWidth(clean) * 1.08;
    const textX = Math.max(x + 2, x + (w - estimatedVisualW) / 2);

    // Optical vertical centering using uppercase cap height (~70% of em)
    const capHeightMm = fontSize * 0.352778 * 0.70;
    const textY = topY + h / 2 + capHeightMm / 2;

    doc.text(clean, textX, textY);
    doc.link(x, topY, w, h, { url });
  }

  function paintPageBackdrop() {
    setFill(PALETTE.bg);
    doc.rect(0, 0, PAGE_W, PAGE_H, 'F');
  }

  function paintInteriorHeader(runningTitle: string) {
    setFill(PALETTE.surface);
    doc.rect(0, 0, PAGE_W, HEADER_BOTTOM, 'F');
    setDraw(PALETTE.border);
    doc.setLineWidth(0.35);
    doc.line(MARGIN, HEADER_BOTTOM, PAGE_W - MARGIN, HEADER_BOTTOM);

    const logoH = 7.8;
    const logoW = logoH * LOGO_RATIO;
    doc.addImage(REX_LOGO_DARK_DATA_URI, 'PNG', MARGIN, 7.6, logoW, logoH);
    doc.link(MARGIN, 7.6, logoW, logoH, { url: REX_MEDIA_CONTACT.websiteUrl });

    drawRightText(CLIENT_PROFILE.brandName.toUpperCase(), PAGE_W - MARGIN, 10.6, 8.0, 'bold');
    setInk(PALETTE.muted);
    drawRightText(runningTitle, PAGE_W - MARGIN, 15.6, 7.4, 'normal');
  }

  function startNewPage(runningTitle: string) {
    doc.addPage();
    paintPageBackdrop();
    paintInteriorHeader(runningTitle);
    y = HEADER_BOTTOM + 6.5;
  }

  function ensureSpace(heightNeeded: number, runningTitle: string) {
    if (y + heightNeeded > SAFE_BOTTOM) {
      startNewPage(runningTitle);
    }
  }

  function drawChapterBanner(chapterIndex: number, headline: string, lead: string, tight = false) {
    const ch = PROPOSAL_CHAPTERS[chapterIndex];
    chapterPages[ch.id] = doc.getNumberOfPages();

    const headSize = tight ? 15.5 : 16.5;
    const headStep = tight ? 6.0 : 6.4;
    const leadStep = tight ? 3.8 : 4.0;

    const headLines = splitLines(headline, CONTENT_W - 6, headSize, 'times', 'bold');
    const leadLines = splitLines(lead, CONTENT_W - 6, 8.8, 'helvetica', 'normal');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    setInk(PALETTE.bronze);
    doc.text(toPdfText(`CHAPTER ${ch.number} · ${ch.title.toUpperCase()}`), MARGIN, y);
    y += 5.0;

    doc.setFont('times', 'bold');
    doc.setFontSize(headSize);
    setInk(PALETTE.green);
    doc.text(headLines, MARGIN, y);
    y += headLines.length * headStep + 1.0;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    setInk(PALETTE.muted);
    doc.text(leadLines, MARGIN, y);
    y += leadLines.length * leadStep + 2.8;

    setDraw(PALETTE.green);
    doc.setLineWidth(0.45);
    doc.line(MARGIN, y, MARGIN + 30, y);
    y += 4.5;
  }

  // =========================================================================
  // PAGE 1: BRANDED COVER & CLICKABLE 8 CHAPTER TABLE OF CONTENTS
  // =========================================================================
  paintPageBackdrop();

  setFill(PALETTE.green);
  doc.rect(0, 0, PAGE_W, 102, 'F');

  const coverLogoH = 11.5;
  const coverLogoW = coverLogoH * LOGO_RATIO;
  doc.addImage(REX_LOGO_LIGHT_DATA_URI, 'PNG', MARGIN, 11, coverLogoW, coverLogoH);
  doc.link(MARGIN, 11, coverLogoW, coverLogoH, { url: REX_MEDIA_CONTACT.websiteUrl });

  setInk(PALETTE.gold);
  drawRightText('COMMERCIAL GROWTH PROPOSAL', PAGE_W - MARGIN, 16, 8.0, 'bold');
  setInk(PALETTE.surface);
  drawRightText(CLIENT_PROFILE.proposalDate, PAGE_W - MARGIN, 21, 7.6, 'normal');

  const coverHeadline = splitLines(
    'The Greenhouse Coffee Growth Architecture',
    CONTENT_W,
    24,
    'times',
    'bold'
  );
  doc.setFont('times', 'bold');
  doc.setFontSize(24);
  setInk(PALETTE.surface);
  doc.text(coverHeadline, MARGIN, 40);

  const coverSub = splitLines(
    `Prepared exclusively for ${CLIENT_PROFILE.brandName} (${CLIENT_PROFILE.cityRegion}) by ${REX_MEDIA_CONTACT.agencyName}. Eight decisive chapters converting physical cafe excellence into full margin footfall, local search dominance, and booked occasions.`,
    CONTENT_W - 4,
    9.6,
    'helvetica',
    'normal'
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.6);
  setInk([226, 234, 230]);
  doc.text(coverSub, MARGIN, 61);

  setFill([15, 76, 65]);
  doc.roundedRect(MARGIN, 79, CONTENT_W, 15.5, 2.5, 2.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.8);
  setInk(PALETTE.gold);
  doc.text(
    '8 CHAPTER DIGITAL GROWTH STRATEGY & 4 MONTH CONTENT CALENDAR',
    MARGIN + 5,
    86.2
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.0);
  setInk(PALETTE.surface);
  doc.text(
    toPdfText(
      'Full scope across Maskan & Gulistan e Jauhar · Investment in Chapter 08 & Dec 2026 to Mar 2027 Calendar'
    ),
    MARGIN + 5,
    91.6
  );

  // Branch Summary Box
  y = 110;
  setFill(PALETTE.surface);
  setDraw(PALETTE.border);
  doc.setLineWidth(0.3);
  doc.roundedRect(MARGIN, y, CONTENT_W, 40, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.0);
  setInk(PALETTE.bronze);
  doc.text('VERIFIED CLIENT & BRANCH FOOTPRINT', MARGIN + 5, y + 6.5);

  const b1 = CLIENT_PROFILE.branches[0];
  const b2 = CLIENT_PROFILE.branches[1];
  const colW = (CONTENT_W - 18) / 2;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.0);
  setInk(PALETTE.green);
  doc.text(toPdfText(b1.name), MARGIN + 5, y + 13.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  setInk(PALETTE.muted);
  doc.text(toPdfText(`Hours: ${b1.hours}`), MARGIN + 5, y + 18);
  doc.text(splitLines(b1.highlights, colW + 4, 7.2, 'helvetica', 'normal').slice(0, 4), MARGIN + 5, y + 22.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.0);
  setInk(PALETTE.green);
  doc.text(toPdfText(b2.name), MARGIN + 13 + colW, y + 13.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  setInk(PALETTE.muted);
  doc.text(toPdfText(`Hours: ${b2.hours}`), MARGIN + 13 + colW, y + 18);
  doc.text(
    splitLines(b2.highlights, colW + 4, 7.2, 'helvetica', 'normal').slice(0, 4),
    MARGIN + 13 + colW,
    y + 22.5
  );

  // 4 Clickable Contact Pills (Centered both X & Y cleanly with zero edge crowding)
  y = 155;
  const pillGap = 3.5;
  const pillW = (CONTENT_W - pillGap * 3) / 4;
  const pillH = 9.6;
  drawLinkPill('www.rexmedia.ae', REX_MEDIA_CONTACT.websiteUrl, MARGIN, y, pillW, pillH, PALETTE.green, PALETTE.surface, 7.2);
  drawLinkPill(REX_MEDIA_CONTACT.email, mailtoUrl, MARGIN + (pillW + pillGap), y, pillW, pillH, PALETTE.bronze, PALETTE.surface, 7.1);
  drawLinkPill(
    `WA: ${REX_MEDIA_CONTACT.phoneDisplay}`,
    whatsappUrl,
    MARGIN + (pillW + pillGap) * 2,
    y,
    pillW,
    pillH,
    [31, 90, 69],
    PALETTE.surface,
    7.2
  );
  drawLinkPill(
    CLIENT_PROFILE.handle,
    CLIENT_PROFILE.instagramUrl,
    MARGIN + (pillW + pillGap) * 3,
    y,
    pillW,
    pillH,
    PALETTE.surface,
    PALETTE.green,
    7.0
  );

  // 8 Chapter + Content Calendar Table of Contents
  const tocStartY = 171;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setInk(PALETTE.bronze);
  doc.text('PROPOSAL CONTENTS (8 CHAPTERS + 4 MONTH CONTENT CALENDAR · CLICK TO JUMP)', MARGIN, tocStartY);

  const tocEntries = [
    ...PROPOSAL_CHAPTERS.map((ch) => ({ id: ch.id, code: ch.number, title: ch.title })),
    {
      id: 'content-calendar',
      code: 'CC',
      title: '4 Month Content Calendar, Strategy & Jan 1 Launch Script (Dec 25, 2026 to Mar 28, 2027)',
    },
  ];

  const tocRowCoords: Array<{ id: string; y: number; h: number }> = [];
  let ty = tocStartY + 4.5;
  const tocRowH = 9.7;
  for (const row of tocEntries) {
    setFill(row.id === 'content-calendar' ? PALETTE.greenSoft : PALETTE.surface);
    setDraw(row.id === 'content-calendar' ? [160, 190, 180] : PALETTE.border);
    doc.roundedRect(MARGIN, ty, CONTENT_W, tocRowH, 1.8, 1.8, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    setInk(PALETTE.bronze);
    doc.text(row.code, MARGIN + 4, ty + 6.1);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.4);
    setInk(PALETTE.green);
    doc.text(toPdfText(row.title), MARGIN + 13, ty + 6.1);

    tocRowCoords.push({ id: row.id, y: ty, h: tocRowH });
    ty += 11.0;
  }

  // =========================================================================
  // PAGE 2: CHAPTER 01 · THE URGENT WAKE UP (Full Single Page)
  // =========================================================================
  startNewPage('Chapter 01 · The Urgent Wake Up');
  drawChapterBanner(
    0,
    'Great Coffee and Spacious Seating. So Why Are Weekday Tables Still Empty?',
    'The Greenhouse Coffee already owns spacious seating, laptop charging, ample parking, staffed security, and late hours across Maskan and Jauhar. Waiting another month compounds empty daytime tables, discount dependency, and missed event bookings.',
    true
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setInk(PALETTE.alertRed);
  doc.text('WHAT WAITING COSTS YOU EVERY DAY', MARGIN, y);
  y += 3.6;

  for (const cost of URGENT_DELAY_COSTS) {
    const bodyLines = splitLines(cost.detail, CONTENT_W - 10, 7.9, 'helvetica', 'normal');
    const cardH = 8.6 + bodyLines.length * 3.5;

    setFill(PALETTE.alertSoft);
    setDraw([225, 185, 165]);
    doc.roundedRect(MARGIN, y, CONTENT_W, cardH, 1.8, 1.8, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    setInk(PALETTE.alertRed);
    doc.text(toPdfText(cost.title), MARGIN + 4.5, y + 5.0);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    setInk(PALETTE.ink);
    doc.text(bodyLines, MARGIN + 4.5, y + 9.2);

    y += cardH + 2.0;
  }

  y += 2.2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setInk(PALETTE.green);
  doc.text('4 IMMEDIATE BUSINESS GAINS ONCE WE ACTIVATE', MARGIN, y);
  y += 3.6;

  for (const gain of IMMEDIATE_BUSINESS_GAINS) {
    const detailLines = splitLines(gain.detail, CONTENT_W - 10, 7.8, 'helvetica', 'normal');
    const cardH = 12.2 + detailLines.length * 3.4;

    setFill(PALETTE.surface);
    setDraw(PALETTE.border);
    doc.roundedRect(MARGIN, y, CONTENT_W, cardH, 1.8, 1.8, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    setInk(PALETTE.green);
    doc.text(toPdfText(`Gain ${gain.index} · ${gain.title}`), MARGIN + 4.5, y + 4.9);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    setInk(PALETTE.ink);
    doc.text(detailLines, MARGIN + 4.5, y + 9.0);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    setInk(PALETTE.bronze);
    doc.text(toPdfText(gain.commercialImpact), MARGIN + 4.5, y + cardH - 2.6);

    y += cardH + 2.0;
  }

  // =========================================================================
  // PAGE 3: CHAPTER 02 · BRAND AUDIT & THE REVENUE LEAK (Full Single Page, Zero Orphan)
  // =========================================================================
  startNewPage('Chapter 02 · Brand Audit & The Revenue Leak');
  drawChapterBanner(
    1,
    'You Already Built a Better Cafe. Now Stop Leaking Its Demand.',
    'Our audit separates the hard to copy physical assets we must protect and amplify from the exact digital leaks costing you weekday footfall and healthy beverage margins.',
    true
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setInk(PALETTE.green);
  doc.text('EXISTING STRENGTHS TO PROTECT & AMPLIFY', MARGIN, y);
  y += 3.6;

  for (const item of AUDIT_STRENGTHS_TO_PROTECT) {
    const lines = splitLines(item.detail, CONTENT_W - 10, 7.7, 'helvetica', 'normal');
    const cardH = 11.4 + lines.length * 3.3;

    setFill(PALETTE.greenSoft);
    setDraw([176, 198, 190]);
    doc.roundedRect(MARGIN, y, CONTENT_W, cardH, 1.8, 1.8, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    setInk(PALETTE.green);
    doc.text(toPdfText(item.title), MARGIN + 4.5, y + 4.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.7);
    setInk(PALETTE.ink);
    doc.text(lines, MARGIN + 4.5, y + 8.7);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    setInk(PALETTE.bronze);
    doc.text(toPdfText(item.urgencyNote), MARGIN + 4.5, y + cardH - 2.4);

    y += cardH + 1.8;
  }

  y += 2.2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setInk(PALETTE.alertRed);
  doc.text('SPECIFIC STRATEGIC LEAKS REX MEDIA FIXES', MARGIN, y);
  y += 3.6;

  for (const leak of AUDIT_REVENUE_LEAKS) {
    const lines = splitLines(leak.detail, CONTENT_W - 10, 7.7, 'helvetica', 'normal');
    const cardH = 11.4 + lines.length * 3.3;

    setFill(PALETTE.alertSoft);
    setDraw([225, 185, 165]);
    doc.roundedRect(MARGIN, y, CONTENT_W, cardH, 1.8, 1.8, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    setInk(PALETTE.alertRed);
    doc.text(toPdfText(leak.title), MARGIN + 4.5, y + 4.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.7);
    setInk(PALETTE.ink);
    doc.text(lines, MARGIN + 4.5, y + 8.7);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    setInk(PALETTE.green);
    doc.text(toPdfText(leak.urgencyNote), MARGIN + 4.5, y + cardH - 2.4);

    y += cardH + 1.8;
  }

  // =========================================================================
  // PAGE 4: CHAPTER 03 · THE COMPETITIVE LANDSCAPE (All 5 Rivals on 1 Page, Zero Orphan)
  // =========================================================================
  startNewPage('Chapter 03 · The Competitive Landscape');
  drawChapterBanner(
    2,
    'Direct Karachi Rivals Taking Your Neighborhood Orders Today',
    'Five direct coffee competitors compete for your exact students, remote workers, families, and specialty coffee drinkers. Below is the exact threat each rival poses and our direct counter strategy.',
    true
  );

  for (let i = 0; i < COMPETITOR_MATRIX.length; i++) {
    const rival = COMPETITOR_MATRIX[i];
    const halfW = (CONTENT_W - 12) / 2;
    const stealLines = splitLines(rival.whyTheyStealOrders, halfW - 6, 7.5, 'helvetica', 'normal');
    const counterLines = splitLines(rival.clientCounter, halfW - 6, 7.5, 'helvetica', 'normal');
    const innerH = Math.max(stealLines.length, counterLines.length) * 3.3 + 8.5;
    const cardH = innerH + 13.0;

    setFill(PALETTE.surface);
    setDraw(PALETTE.border);
    doc.roundedRect(MARGIN, y, CONTENT_W, cardH, 1.8, 1.8, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    setInk(PALETTE.green);
    doc.text(toPdfText(`0${i + 1} · ${rival.name}`), MARGIN + 4.5, y + 5.3);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    setInk(PALETTE.bronze);
    doc.text(toPdfText(`${rival.positioning} · ${rival.zone}`), MARGIN + 4.5, y + 9.2);

    const boxTop = y + 11.0;
    setFill(PALETTE.alertSoft);
    doc.roundedRect(MARGIN + 4.5, boxTop, halfW, innerH, 1.4, 1.4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    setInk(PALETTE.alertRed);
    doc.text('WHY THEY STEAL ORDERS / CLIENTS', MARGIN + 7.2, boxTop + 4.3);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    setInk(PALETTE.ink);
    doc.text(stealLines, MARGIN + 7.2, boxTop + 8.0);

    setFill(PALETTE.greenSoft);
    doc.roundedRect(MARGIN + 7.5 + halfW, boxTop, halfW, innerH, 1.4, 1.4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    setInk(PALETTE.green);
    doc.text('THE GREENHOUSE COFFEE COUNTER', MARGIN + 10.2 + halfW, boxTop + 4.3);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    setInk(PALETTE.ink);
    doc.text(counterLines, MARGIN + 10.2 + halfW, boxTop + 8.0);

    y += cardH + 2.2;
  }

  // =========================================================================
  // PAGE 5: CHAPTER 04 · CORE GROWTH ARCHITECTURE (All 8 Services on 1 Page, Zero Orphan)
  // =========================================================================
  startNewPage('Chapter 04 · Core Growth Architecture');
  drawChapterBanner(
    3,
    'All 8 Core Services Engineered Into One Connected Growth Engine',
    'Rather than isolated posts or random ad boosts, every core service feeds directly into the next so attention turns into local discovery, branch visits, and repeat orders.',
    true
  );

  for (const svc of CORE_SERVICES) {
    const connectedNames = svc.connectedServices
      .map((cid) => CORE_SERVICES.find((s) => s.id === cid)?.shortName)
      .filter(Boolean)
      .join(', ');
    const execLines = splitLines(svc.rexMediaExecution, CONTENT_W - 9, 7.6, 'helvetica', 'normal');
    const outLines = splitLines(
      `Outcome: ${svc.commercialOutcome} · Feeds Into: ${connectedNames}`,
      CONTENT_W - 9,
      7.4,
      'helvetica',
      'bold'
    );
    const cardH = 9.5 + execLines.length * 3.25 + outLines.length * 3.15;

    setFill(PALETTE.surface);
    setDraw(PALETTE.border);
    doc.roundedRect(MARGIN, y, CONTENT_W, cardH, 1.8, 1.8, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    setInk(PALETTE.green);
    doc.text(toPdfText(`${svc.indexNumber} · ${svc.name}`), MARGIN + 4.5, y + 5.0);

    setInk(PALETTE.bronze);
    drawRightText(
      svc.classification,
      PAGE_W - MARGIN - 4.5,
      y + 5.0,
      7.9,
      'bold'
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    setInk(PALETTE.ink);
    doc.text(execLines, MARGIN + 4.5, y + 9.0);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    setInk(PALETTE.green);
    doc.text(outLines, MARGIN + 4.5, y + 9.6 + execLines.length * 3.25);

    y += cardH + 1.8;
  }

  // =========================================================================
  // PAGE 6: CHAPTER 05 · SEARCH, GOOGLE REVIEWS & DIRECT WEBSITE CONVERSION
  // =========================================================================
  startNewPage('Chapter 05 · Search, Reviews & Website Conversion');
  drawChapterBanner(
    4,
    'Capture Customers the Exact Minute They Search Nearby',
    'Social reels spark desire while Google Maps, local search, AI recommendations, and thegreenhouse.pk close guests who are actively choosing where to drive right now.'
  );

  for (const pillar of SEARCH_CONVERSION_PILLARS) {
    const gapLines = splitLines(`Current Gap: ${pillar.gap}`, CONTENT_W - 10, 8.0, 'helvetica', 'normal');
    const execLines = splitLines(
      `Rex Media Execution: ${pillar.execution}`,
      CONTENT_W - 10,
      8.0,
      'helvetica',
      'normal'
    );
    const bulletLines = splitLines(
      pillar.bullets.map((b) => `· ${b}`).join('   '),
      CONTENT_W - 10,
      7.7,
      'helvetica',
      'normal'
    );
    const outLines = splitLines(`Outcome: ${pillar.outcome}`, CONTENT_W - 10, 7.9, 'helvetica', 'bold');
    const cardH =
      14 + (gapLines.length + execLines.length + bulletLines.length + outLines.length) * 3.7;

    setFill(PALETTE.surface);
    setDraw(PALETTE.border);
    doc.roundedRect(MARGIN, y, CONTENT_W, cardH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.6);
    setInk(PALETTE.green);
    doc.text(toPdfText(`System ${pillar.index} · ${pillar.title}`), MARGIN + 5, y + 6.0);

    let cy = y + 10.8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.0);
    setInk(PALETTE.alertRed);
    doc.text(gapLines, MARGIN + 5, cy);
    cy += gapLines.length * 3.7 + 1.2;

    setInk(PALETTE.ink);
    doc.text(execLines, MARGIN + 5, cy);
    cy += execLines.length * 3.7 + 1.2;

    setInk(PALETTE.muted);
    doc.setFontSize(7.7);
    doc.text(bulletLines, MARGIN + 5, cy);
    cy += bulletLines.length * 3.7 + 1.2;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.9);
    setInk(PALETTE.green);
    doc.text(outLines, MARGIN + 5, cy);

    y += cardH + 3.5;
  }

  // =========================================================================
  // PAGE 7: CHAPTER 06 · LOCAL BUZZ, PROMOTIONAL CAMPAIGNS & REPEAT LOYALTY
  // =========================================================================
  startNewPage('Chapter 06 · Local Buzz, Campaigns & Loyalty');
  drawChapterBanner(
    5,
    'Replace One Day Discount Spikes With Full Margin Neighborhood Loyalty',
    'Structured monthly reels, local Meta radius targeting around Maskan and Jauhar, and smart value bundles build habitual regulars who pay full menu margins.'
  );

  for (const item of LOCAL_BUZZ_PILLARS) {
    const execLines = splitLines(item.execution, CONTENT_W - 10, 8.2, 'helvetica', 'normal');
    const actLines = splitLines(
      `Customer Action: ${item.customerAction}`,
      CONTENT_W - 10,
      7.9,
      'helvetica',
      'bold'
    );
    const cardH = 15 + (execLines.length + actLines.length) * 3.85;

    setFill(PALETTE.surface);
    setDraw(PALETTE.border);
    doc.roundedRect(MARGIN, y, CONTENT_W, cardH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    setInk(PALETTE.green);
    doc.text(toPdfText(`Engine ${item.index} · ${item.title}`), MARGIN + 5, y + 6.0);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    setInk(PALETTE.bronze);
    doc.text(toPdfText(item.focus), MARGIN + 5, y + 10.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    setInk(PALETTE.ink);
    doc.text(execLines, MARGIN + 5, y + 14.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.9);
    setInk(PALETTE.green);
    doc.text(actLines, MARGIN + 5, y + 15.6 + execLines.length * 3.85);

    y += cardH + 3.2;
  }

  y += 2;
  setFill(PALETTE.green);
  doc.roundedRect(MARGIN, y, CONTENT_W, 59, 2.5, 2.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setInk(PALETTE.gold);
  doc.text('4 STAGE LOCAL RADIUS META FUNNEL', MARGIN + 5, y + 7.2);

  let fy = y + 13.5;
  for (const stage of PERFORMANCE_FUNNEL_STAGES) {
    const sLines = splitLines(
      `${stage.step} · ${stage.name}: ${stage.detail}`,
      CONTENT_W - 10,
      8.0,
      'helvetica',
      'normal'
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.0);
    setInk(PALETTE.surface);
    doc.text(sLines, MARGIN + 5, fy);
    fy += sLines.length * 3.85 + 2.4;
  }

  // =========================================================================
  // PAGE 8: CHAPTER 07 · 6 MONTH ROADMAP & 3 PILLAR ACCOUNTABILITY (1 Page, Zero Orphan)
  // =========================================================================
  startNewPage('Chapter 07 · 6 Month Roadmap & Accountability');
  drawChapterBanner(
    6,
    'Clear 6 Month Execution & Commercial Accountability Tied to Real Sales',
    'Structured rollout milestones over 6 months paired with a transparent 3 pillar monthly reporting framework tied directly to branch inquiries, redemptions, and cashier reported visits.',
    true
  );

  for (const phase of SIX_MONTH_ROADMAP) {
    const delText = phase.deliverables.map((d) => `· ${d}`).join('  ');
    const delLines = splitLines(delText, CONTENT_W - 9, 7.6, 'helvetica', 'normal');
    const shiftLines = splitLines(
      `Commercial Shift: ${phase.commercialShift}`,
      CONTENT_W - 9,
      7.4,
      'helvetica',
      'bold'
    );
    const cardH = 10.6 + delLines.length * 3.3 + shiftLines.length * 3.2;

    setFill(PALETTE.surface);
    setDraw(PALETTE.border);
    doc.roundedRect(MARGIN, y, CONTENT_W, cardH, 1.8, 1.8, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    setInk(PALETTE.green);
    doc.text(toPdfText(`${phase.window} · ${phase.title}`), MARGIN + 4.5, y + 5.0);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    setInk(PALETTE.ink);
    doc.text(delLines, MARGIN + 4.5, y + 9.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    setInk(PALETTE.bronze);
    doc.text(shiftLines, MARGIN + 4.5, y + 9.8 + delLines.length * 3.3);

    y += cardH + 2.0;
  }

  y += 2.2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setInk(PALETTE.green);
  doc.text('3 PILLAR COMMERCIAL ACCOUNTABILITY FRAMEWORK', MARGIN, y);
  y += 3.6;

  for (const pillar of ACCOUNTABILITY_PILLARS) {
    const sigLines = splitLines(
      pillar.trackedSignals.map((s) => `· ${s}`).join('  '),
      CONTENT_W - 9,
      7.5,
      'helvetica',
      'normal'
    );
    const useLines = splitLines(
      `Management Use: ${pillar.decisionUse}`,
      CONTENT_W - 9,
      7.4,
      'helvetica',
      'bold'
    );
    const cardH = 10.4 + sigLines.length * 3.25 + useLines.length * 3.15;

    setFill(PALETTE.greenSoft);
    setDraw([176, 198, 190]);
    doc.roundedRect(MARGIN, y, CONTENT_W, cardH, 1.8, 1.8, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.7);
    setInk(PALETTE.green);
    doc.text(toPdfText(`${pillar.pillarNumber} · ${pillar.title}`), MARGIN + 4.5, y + 4.9);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    setInk(PALETTE.ink);
    doc.text(sigLines, MARGIN + 4.5, y + 9.0);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    setInk(PALETTE.bronze);
    doc.text(useLines, MARGIN + 4.5, y + 9.6 + sigLines.length * 3.25);

    y += cardH + 1.9;
  }

  // =========================================================================
  // PAGE 9: CHAPTER 08 · INVESTMENT, SINGLE COLUMN DELIVERABLES & OPTIONAL ADD ONS
  // =========================================================================
  startNewPage('Chapter 08 · Investment & Monthly Deliverables');
  drawChapterBanner(
    7,
    'YOUR COMPLETE GROWTH ENGINE. ONE CLEAR MONTHLY INVESTMENT.',
    `Confirmed Monthly Retainer: ${formatPkr(
      CLIENT_PROFILE.confirmedMonthlyRetainerPkr
    )} / month covering all 8 core services across Maskan and Gulistan e Jauhar. Paid advertising spend is billed directly to ad platforms and remains explicitly separate.`
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.0);
  setInk(PALETTE.bronze);
  doc.text('MONTHLY DELIVERABLES (SINGLE COLUMN BREAKDOWN)', MARGIN, y);
  y += 4.2;

  for (const svc of CORE_SERVICES) {
    const descLines = splitLines(svc.deliverableSummary, CONTENT_W - 50, 7.9, 'helvetica', 'normal');
    const rowH = Math.max(12.2, 6.8 + descLines.length * 3.7);

    setFill(PALETTE.surface);
    doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    setDraw(PALETTE.border);
    doc.setLineWidth(0.28);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    setInk(PALETTE.green);
    doc.text(toPdfText(`${svc.indexNumber}  ${svc.name}`), MARGIN + 4, y + 5.1);

    setInk(PALETTE.green);
    drawRightText(`${formatPkr(svc.monthlyPricePkr)} / mo`, PAGE_W - MARGIN - 4.5, y + 5.1, 8.6, 'bold');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    setInk(PALETTE.muted);
    doc.text(descLines, MARGIN + 10.5, y + 9.4);

    y += rowH;
  }

  setFill(PALETTE.green);
  doc.rect(MARGIN, y, CONTENT_W, 11.2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.6);
  setInk(PALETTE.surface);
  doc.text('CONFIRMED MONTHLY RETAINER (PAID AD SPEND SEPARATE)', MARGIN + 4, y + 7.1);
  setInk(PALETTE.gold);
  drawRightText(
    `${formatPkr(CLIENT_PROFILE.confirmedMonthlyRetainerPkr)} / MONTH`,
    PAGE_W - MARGIN - 4.5,
    y + 7.1,
    8.6,
    'bold'
  );
  y += 15.2;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setInk(PALETTE.bronze);
  doc.text('OPTIONAL ADD ONS (OUTSIDE CORE RETAINER)', MARGIN, y);
  y += 4.0;

  for (const addon of OPTIONAL_ADD_ONS) {
    const scopeLines = splitLines(addon.scope, CONTENT_W - 10, 7.7, 'helvetica', 'normal');
    const h = 9.8 + scopeLines.length * 3.5;

    setFill(PALETTE.bronzeSoft);
    setDraw([220, 204, 184]);
    doc.roundedRect(MARGIN, y, CONTENT_W, h, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.1);
    setInk(PALETTE.green);
    doc.text(toPdfText(addon.name), MARGIN + 4, y + 5.0);

    setInk(PALETTE.bronze);
    drawRightText(addon.pricingLabel, PAGE_W - MARGIN - 4, y + 5.0, 7.6, 'bold');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.7);
    setInk(PALETTE.ink);
    doc.text(scopeLines, MARGIN + 4, y + 9.1);
    y += h + 2.0;
  }

  // =========================================================================
  // PAGE 10: CHAPTER 08 CONT. · ORDER YOUR GROWTH & LAUNCH READINESS (Clean Full Final Page)
  // =========================================================================
  startNewPage('Chapter 08 · Order Your Growth Booking & Launch Readiness');

  const ticketRowH = 12.6;
  const ticketLinesHeight = ORDER_GROWTH_TICKET_LINES.length * ticketRowH;
  const ticketBoxH = 22 + ticketLinesHeight + 28;

  setFill(PALETTE.surface);
  setDraw(PALETTE.green);
  doc.setLineWidth(0.5);
  doc.roundedRect(MARGIN, y, CONTENT_W, ticketBoxH, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  setInk(PALETTE.green);
  doc.text('ORDER YOUR GROWTH BOOKING SUMMARY (DIRECT SERVICE SCOPE)', MARGIN + 5, y + 8.0);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  setInk(PALETTE.muted);
  doc.text(
    toPdfText(
      `Client: ${CLIENT_PROFILE.brandName} · Confirmed Investment: ${formatPkr(
        CLIENT_PROFILE.confirmedMonthlyRetainerPkr
      )} / month · Paid Ad Spend Separate`
    ),
    MARGIN + 5,
    y + 13.4
  );

  let ky = y + 20.4;
  for (let idx = 0; idx < ORDER_GROWTH_TICKET_LINES.length; idx++) {
    const line = ORDER_GROWTH_TICKET_LINES[idx];
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    setInk(PALETTE.green);
    doc.text(toPdfText(`0${idx + 1} · ${line.serviceName}`), MARGIN + 5, ky);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    setInk(PALETTE.muted);
    doc.text(toPdfText(line.includedDetail), MARGIN + 11.5, ky + 4.6);

    if (idx < ORDER_GROWTH_TICKET_LINES.length - 1) {
      setDraw(PALETTE.border);
      doc.setLineWidth(0.2);
      doc.line(MARGIN + 5, ky + 7.6, PAGE_W - MARGIN - 5, ky + 7.6);
    }
    ky += ticketRowH;
  }

  const btnTop = ky + 2.5;
  const btnGap = 3.5;
  const btnW = (CONTENT_W - 10 - btnGap * 2) / 3;
  drawLinkPill(
    `Email ${REX_MEDIA_CONTACT.email}`,
    mailtoUrl,
    MARGIN + 5,
    btnTop,
    btnW,
    9.6,
    PALETTE.green,
    PALETTE.gold,
    7.4
  );
  drawLinkPill(
    `WhatsApp ${REX_MEDIA_CONTACT.phoneDisplay}`,
    whatsappUrl,
    MARGIN + 5 + (btnW + btnGap),
    btnTop,
    btnW,
    9.6,
    [31, 90, 69],
    PALETTE.surface,
    7.4
  );
  drawLinkPill(
    `Call ${REX_MEDIA_CONTACT.phoneDisplay}`,
    REX_MEDIA_CONTACT.phoneHref,
    MARGIN + 5 + (btnW + btnGap) * 2,
    btnTop,
    btnW,
    9.6,
    PALETTE.bronze,
    PALETTE.surface,
    7.4
  );

  const btnTop2 = btnTop + 11.8;
  drawLinkPill(
    `Visit ${REX_MEDIA_CONTACT.websiteLabel}`,
    REX_MEDIA_CONTACT.websiteUrl,
    MARGIN + 5,
    btnTop2,
    btnW,
    9.0,
    PALETTE.bg,
    PALETTE.green,
    7.4
  );
  drawLinkPill(
    `Client: ${CLIENT_PROFILE.websiteLabel}`,
    CLIENT_PROFILE.websiteUrl,
    MARGIN + 5 + (btnW + btnGap),
    btnTop2,
    btnW,
    9.0,
    PALETTE.bg,
    PALETTE.green,
    7.4
  );
  drawLinkPill(
    'Open Interactive Web Proposal',
    liveUrl,
    MARGIN + 5 + (btnW + btnGap) * 2,
    btnTop2,
    btnW,
    9.0,
    PALETTE.bg,
    PALETTE.green,
    7.3
  );

  y += ticketBoxH + 6;

  // Structured Client Responsibilities Card
  const respBoxTop = y;
  let ry = y + 11.5;
  const respBlocks: Array<{ lines: string[]; yPos: number }> = [];
  for (let i = 0; i < CLIENT_RESPONSIBILITIES.length; i++) {
    const rLines = splitLines(`0${i + 1} · ${CLIENT_RESPONSIBILITIES[i]}`, CONTENT_W - 10, 8.1, 'helvetica', 'normal');
    respBlocks.push({ lines: rLines, yPos: ry });
    ry += rLines.length * 3.8 + 2.4;
  }
  const respBoxH = ry - respBoxTop + 2.5;

  setFill(PALETTE.greenSoft);
  setDraw([176, 198, 190]);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN, respBoxTop, CONTENT_W, respBoxH, 2.2, 2.2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  setInk(PALETTE.green);
  doc.text('CLIENT RESPONSIBILITIES FOR SMOOTH MONTH 1 LAUNCH', MARGIN + 5, respBoxTop + 6.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  setInk(PALETTE.ink);
  for (const blk of respBlocks) {
    doc.text(blk.lines, MARGIN + 5, blk.yPos);
  }
  y = respBoxTop + respBoxH + 6;

  // Closing Executive Partnership Card
  const closeLines = splitLines(
    'Why Partner With Rex Media Now: You replace fragmented freelancers and slow internal guesswork with one senior team accountable for creative video shoots, graphic design, community management, paid media, Google Maps optimization, AI search readiness, website care, and monthly commercial reviews across Maskan and Gulistan e Jauhar.',
    CONTENT_W - 10,
    8.2,
    'helvetica',
    'normal'
  );
  const closeBoxH = 14 + closeLines.length * 3.9;
  ensureSpace(closeBoxH + 2, 'Chapter 08 · Order Your Growth Booking & Launch Readiness');
  setFill(PALETTE.green);
  doc.roundedRect(MARGIN, y, CONTENT_W, closeBoxH, 2.5, 2.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setInk(PALETTE.gold);
  doc.text('READY TO LOCK MONTH 1 PRODUCTION & AUDIT SLOTS', MARGIN + 5, y + 6.8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  setInk(PALETTE.surface);
  doc.text(closeLines, MARGIN + 5, y + 12.2);

  // =========================================================================
  // CONTENT CALENDAR ADDENDUM: STRATEGY, JAN 1 LAUNCH SCRIPT & 4 MONTH PLAN
  // =========================================================================
  const calRunningTitle = 'Content Calendar Addendum · Dec 25, 2026 to Mar 28, 2027';
  startNewPage(calRunningTitle);
  chapterPages['content-calendar'] = doc.getNumberOfPages();

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setInk(PALETTE.bronze);
  doc.text('CONTENT CALENDAR ADDENDUM · DEC 25, 2026 TO MAR 28, 2027', MARGIN, y);
  y += 5.0;

  const calHeadLines = splitLines(
    '4 Month Social Media Strategy & Scheduled Content Calendar',
    CONTENT_W - 6,
    15.5,
    'times',
    'bold'
  );
  doc.setFont('times', 'bold');
  doc.setFontSize(15.5);
  setInk(PALETTE.green);
  doc.text(calHeadLines, MARGIN, y);
  y += calHeadLines.length * 6.0 + 1.0;

  const calLeadLines = splitLines(
    `${BRAND_POSITIONING_LINE} Covers ${CAMPAIGN_CALENDAR_DAYS.length} planned brand Reels, Static Posts, and Seasonal Campaigns following the exact scheduled spacing across Maskan and Gulistan e Jauhar, with unscheduled gap dates left open for flexible Micro Influencer Collaborations.`,
    CONTENT_W - 6,
    8.5,
    'helvetica',
    'normal'
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setInk(PALETTE.muted);
  doc.text(calLeadLines, MARGIN, y);
  y += calLeadLines.length * 3.8 + 2.5;

  setDraw(PALETTE.green);
  doc.setLineWidth(0.45);
  doc.line(MARGIN, y, MARGIN + 30, y);
  y += 4.5;

  // 5 Strategic Pillars
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.6);
  setInk(PALETTE.green);
  doc.text('5 STRATEGIC CONTENT PILLARS', MARGIN, y);
  y += 3.6;

  for (const item of FIVE_STRATEGIC_PILLARS) {
    const exLines = splitLines(item.examples, CONTENT_W - 10, 7.6, 'helvetica', 'normal');
    const rowH = 8.4 + exLines.length * 3.3;
    ensureSpace(rowH + 1.8, calRunningTitle);
    setFill(PALETTE.surface);
    setDraw(PALETTE.border);
    doc.setLineWidth(0.28);
    doc.roundedRect(MARGIN, y, CONTENT_W, rowH, 1.6, 1.6, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.4);
    setInk(PALETTE.green);
    doc.text(toPdfText(item.pillar), MARGIN + 4.2, y + 4.7);

    setInk(PALETTE.bronze);
    drawRightText(`Goal: ${item.primaryGoal}`, PAGE_W - MARGIN - 4.2, y + 4.7, 7.5, 'bold');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    setInk(PALETTE.ink);
    doc.text(exLines, MARGIN + 4.2, y + 8.5);
    y += rowH + 1.6;
  }

  // Micro Influencer Strategy Card
  y += 2.0;
  const microSummaryLines = splitLines(
    MICRO_INFLUENCER_STRATEGY.summary,
    CONTENT_W - 9,
    7.6,
    'helvetica',
    'normal'
  );
  const microBulletLines = splitLines(
    MICRO_INFLUENCER_STRATEGY.bullets.map((b) => `· ${b}`).join('  '),
    CONTENT_W - 9,
    7.4,
    'helvetica',
    'normal'
  );
  const microH = 11.2 + microSummaryLines.length * 3.3 + microBulletLines.length * 3.2;
  ensureSpace(microH + 2.5, calRunningTitle);
  setFill(PALETTE.greenSoft);
  setDraw([176, 198, 190]);
  doc.roundedRect(MARGIN, y, CONTENT_W, microH, 1.8, 1.8, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  setInk(PALETTE.green);
  doc.text(toPdfText(MICRO_INFLUENCER_STRATEGY.title.toUpperCase()), MARGIN + 4.2, y + 5.0);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  setInk(PALETTE.ink);
  doc.text(microSummaryLines, MARGIN + 4.2, y + 9.0);
  doc.setFontSize(7.4);
  setInk(PALETTE.muted);
  doc.text(microBulletLines, MARGIN + 4.2, y + 10.2 + microSummaryLines.length * 3.3);
  y += microH + 3.0;

  // Location Integration Matrix & Campaign KPIs (Two Column Executive Grid)
  const twoColGap = 3.5;
  const halfColW = (CONTENT_W - twoColGap) / 2;
  const locRows = LOCATION_INTEGRATION_MATRIX.map(
    (r) => `${r.contentType}: ${r.locationApproach}`
  );
  const kpiRows = CAMPAIGN_KPI_TABLE.map((r) => `${r.objective}: ${r.kpis}`);
  const locWrapped = locRows.map((line) => splitLines(`· ${line}`, halfColW - 7, 7.2, 'helvetica', 'normal'));
  const kpiWrapped = kpiRows.map((line) => splitLines(`· ${line}`, halfColW - 7, 7.2, 'helvetica', 'normal'));
  const locTotalLines = locWrapped.reduce((s, a) => s + a.length, 0);
  const kpiTotalLines = kpiWrapped.reduce((s, a) => s + a.length, 0);
  const matrixBoxH = 11.5 + Math.max(locTotalLines, kpiTotalLines) * 3.25 + 3.0;

  ensureSpace(matrixBoxH + 2.5, calRunningTitle);
  setFill(PALETTE.surface);
  setDraw(PALETTE.border);
  doc.roundedRect(MARGIN, y, halfColW, matrixBoxH, 1.8, 1.8, 'FD');
  doc.roundedRect(MARGIN + halfColW + twoColGap, y, halfColW, matrixBoxH, 1.8, 1.8, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setInk(PALETTE.bronze);
  doc.text('LOCATION INTEGRATION POLICY', MARGIN + 3.8, y + 5.2);
  doc.text('CAMPAIGN MEASUREMENT KPIS', MARGIN + halfColW + twoColGap + 3.8, y + 5.2);

  let ly = y + 9.4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  setInk(PALETTE.ink);
  for (const lines of locWrapped) {
    doc.text(lines, MARGIN + 3.8, ly);
    ly += lines.length * 3.25 + 0.5;
  }

  let kpy = y + 9.4;
  for (const lines of kpiWrapped) {
    doc.text(lines, MARGIN + halfColW + twoColGap + 3.8, kpy);
    kpy += lines.length * 3.25 + 0.5;
  }
  y += matrixBoxH + 3.0;

  // Seasonal Alignment Notes
  const seasonWrapped = SEASONAL_ALIGNMENT_NOTES.map((n) =>
    splitLines(`${n.dateItem}: ${n.recommendation}`, CONTENT_W - 9, 7.4, 'helvetica', 'normal')
  );
  const seasonH =
    10.0 + seasonWrapped.reduce((s, a) => s + a.length * 3.25 + 1.2, 0);
  ensureSpace(seasonH + 2.0, calRunningTitle);
  setFill(PALETTE.bronzeSoft);
  setDraw([220, 204, 184]);
  doc.roundedRect(MARGIN, y, CONTENT_W, seasonH, 1.8, 1.8, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setInk(PALETTE.bronze);
  doc.text('SEASONAL & CULTURAL ALIGNMENT NOTES (2026 TO 2027)', MARGIN + 4.2, y + 5.0);
  let sy = y + 9.0;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  setInk(PALETTE.ink);
  for (const lines of seasonWrapped) {
    doc.text(lines, MARGIN + 4.2, sy);
    sy += lines.length * 3.25 + 1.2;
  }

  // =========================================================================
  // FEATURED PRODUCTION SCRIPT PAGE: JANUARY 1, 2027 (28 SECOND HERO REEL)
  // =========================================================================
  const jan1Entry = CAMPAIGN_CALENDAR_DAYS.find((d) => d.isoDate === '2027-01-01');
  if (jan1Entry?.productionScript) {
    const script = jan1Entry.productionScript;
    const scriptTitle = 'Featured Hero Reel Script · Jan 01, 2027';
    startNewPage(scriptTitle);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    setInk(PALETTE.bronze);
    doc.text('FEATURED LAUNCH REEL · JANUARY 01, 2027 · REEL 06', MARGIN, y);
    y += 5.0;

    const sHeadLines = splitLines(script.heading, CONTENT_W - 6, 14.5, 'times', 'bold');
    doc.setFont('times', 'bold');
    doc.setFontSize(14.5);
    setInk(PALETTE.green);
    doc.text(sHeadLines, MARGIN, y);
    y += sHeadLines.length * 5.6 + 1.2;

    const sLeadLines = splitLines(jan1Entry.reelDescription, CONTENT_W - 6, 8.1, 'helvetica', 'normal');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    setInk(PALETTE.muted);
    doc.text(sLeadLines, MARGIN, y);
    y += sLeadLines.length * 3.5 + 3.0;

    const c1W = 20;
    const c2W = 63;
    const c3W = 55;
    const c4W = CONTENT_W - c1W - c2W - c3W;
    setFill(PALETTE.green);
    doc.rect(MARGIN, y, CONTENT_W, 7.6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.3);
    setInk(PALETTE.gold);
    doc.text('TIME', MARGIN + 2.5, y + 5.1);
    doc.text('VISUAL & SHOOT DIRECTION', MARGIN + c1W + 2.5, y + 5.1);
    doc.text('AUDIO / SFX & VOICEOVER', MARGIN + c1W + c2W + 2.5, y + 5.1);
    doc.text('ON SCREEN TEXT', MARGIN + c1W + c2W + c3W + 2.5, y + 5.1);
    y += 7.6;

    for (let bi = 0; bi < script.beats.length; bi++) {
      const beat = script.beats[bi];
      const tLines = splitLines(beat.time, c1W - 3.5, 7.0, 'helvetica', 'bold');
      const vLines = splitLines(beat.visualAndShoot, c2W - 4.5, 7.0, 'helvetica', 'normal');
      const aLines = splitLines(beat.audioAndVo, c3W - 4.5, 7.0, 'helvetica', 'normal');
      const oLines = splitLines(beat.onScreenText, c4W - 4.5, 7.0, 'helvetica', 'bold');
      const maxL = Math.max(tLines.length, vLines.length, aLines.length, oLines.length);
      const rowH = Math.max(8.5, maxL * 3.15 + 3.8);

      ensureSpace(rowH + 1, scriptTitle);
      setFill(bi % 2 === 0 ? PALETTE.surface : PALETTE.bg);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
      setDraw(PALETTE.border);
      doc.setLineWidth(0.22);
      doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.0);
      setInk(PALETTE.bronze);
      doc.text(tLines, MARGIN + 2.2, y + 4.3);

      doc.setFont('helvetica', 'normal');
      setInk(PALETTE.ink);
      doc.text(vLines, MARGIN + c1W + 2.2, y + 4.3);

      setInk(PALETTE.muted);
      doc.text(aLines, MARGIN + c1W + c2W + 2.2, y + 4.3);

      doc.setFont('helvetica', 'bold');
      setInk(PALETTE.green);
      doc.text(oLines, MARGIN + c1W + c2W + c3W + 2.2, y + 4.3);

      y += rowH;
    }

    y += 3.5;
    const voText = script.voAlternatives.map((v, i) => `0${i + 1}. ${v}`).join('   ');
    const voLines = splitLines(voText, CONTENT_W - 9, 7.4, 'helvetica', 'normal');
    const tipsText = script.proTips.map((t) => `${t.title}: ${t.detail}`).join('  ·  ');
    const tipsLines = splitLines(tipsText, CONTENT_W - 9, 7.3, 'helvetica', 'normal');
    const notesH = 14.5 + (voLines.length + tipsLines.length) * 3.25;
    ensureSpace(notesH + 2, scriptTitle);
    setFill(PALETTE.greenSoft);
    setDraw([176, 198, 190]);
    doc.roundedRect(MARGIN, y, CONTENT_W, notesH, 1.8, 1.8, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    setInk(PALETTE.green);
    doc.text('VOICEOVER ALTERNATIVES & DIRECTOR SHOOT NOTES', MARGIN + 4.2, y + 5.0);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    setInk(PALETTE.ink);
    doc.text(voLines, MARGIN + 4.2, y + 9.0);
    doc.setFontSize(7.3);
    setInk(PALETTE.muted);
    doc.text(tipsLines, MARGIN + 4.2, y + 11.2 + voLines.length * 3.25);
  }

  // =========================================================================
  // COMPLETE 4 MONTH SCHEDULED CONTENT CALENDAR (EXACT SCHEDULED DATES + GAPS)
  // =========================================================================
  for (const monthMeta of CALENDAR_MONTHS) {
    const monthEntries = CAMPAIGN_CALENDAR_DAYS.filter((d) => d.monthId === monthMeta.id);
    const monthRunningTitle = `Content Calendar · ${monthMeta.fullLabel}`;

    startNewPage(monthRunningTitle);

    setFill(PALETTE.green);
    doc.roundedRect(MARGIN, y, CONTENT_W, 17.5, 2.2, 2.2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.8);
    setInk(PALETTE.gold);
    doc.text(toPdfText(`${monthMeta.fullLabel.toUpperCase()} · ${monthMeta.dateSpanLabel.toUpperCase()}`), MARGIN + 4.5, y + 6.8);

    setInk(PALETTE.surface);
    drawRightText(
      `${monthEntries.length} Scheduled Posts`,
      PAGE_W - MARGIN - 4.5,
      y + 6.8,
      7.7,
      'bold'
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.7);
    setInk([226, 234, 230]);
    doc.text(
      toPdfText(
        `Focus: ${monthMeta.themeNote} · Open dates between posts remain clear for flexible Micro Influencer Collabs`
      ),
      MARGIN + 4.5,
      y + 12.8
    );
    y += 20.5;

    for (const entry of monthEntries) {
      const descLines = splitLines(entry.reelDescription, CONTENT_W - 9, 7.4, 'helvetica', 'normal');
      const metaParts = [
        `Location: ${entry.locationIntegration}`,
        entry.isSavedReference ? 'Saved Instagram Reference' : '',
        entry.paidRecommendation ? `Paid: ${entry.paidRecommendation}` : '',
        entry.strategicNote ? `Note: ${entry.strategicNote}` : '',
      ].filter(Boolean);
      const metaLines = splitLines(metaParts.join(' · '), CONTENT_W - 9, 7.0, 'helvetica', 'bold');
      const cardH = 12.2 + descLines.length * 3.2 + metaLines.length * 3.05;

      ensureSpace(cardH + 2.0, monthRunningTitle);

      setFill(entry.isSavedReference ? PALETTE.bronzeSoft : PALETTE.surface);
      setDraw(entry.isSavedReference ? [216, 194, 168] : PALETTE.border);
      doc.setLineWidth(0.28);
      doc.roundedRect(MARGIN, y, CONTENT_W, cardH, 1.6, 1.6, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.4);
      setInk(PALETTE.bronze);
      const badgeLabel = entry.isSavedReference
        ? `${entry.displayDate} (${entry.shortWeekday}) · ${entry.formatCode} · SAVED REF`
        : `${entry.displayDate} (${entry.shortWeekday}) · ${entry.formatCode}`;
      doc.text(toPdfText(badgeLabel), MARGIN + 4.0, y + 4.5);

      setInk(PALETTE.muted);
      drawRightText(`${entry.pillar} · ${entry.postTime}`, PAGE_W - MARGIN - 4.0, y + 4.5, 7.0, 'normal');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.4);
      setInk(PALETTE.green);
      doc.text(toPdfText(entry.title), MARGIN + 4.0, y + 8.6);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      setInk(PALETTE.ink);
      doc.text(descLines, MARGIN + 4.0, y + 12.3);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.0);
      setInk(PALETTE.green);
      doc.text(metaLines, MARGIN + 4.0, y + 12.8 + descLines.length * 3.2);

      y += cardH + 1.8;
    }
  }

  // =========================================================================
  // STAMP TOC PAGE NUMBERS + CLICKABLE LINKS & RUNNING FOOTER ON ALL PAGES
  // =========================================================================
  const totalPages = doc.getNumberOfPages();

  doc.setPage(1);
  for (const row of tocRowCoords) {
    const targetPage = chapterPages[row.id] ?? 2;
    setInk(PALETTE.bronze);
    drawRightText(`Page ${targetPage}`, PAGE_W - MARGIN - 4, row.y + 6.1, 8.0, 'bold');
    doc.link(MARGIN, row.y, CONTENT_W, row.h, { pageNumber: targetPage });
  }

  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    setDraw(PALETTE.border);
    doc.setLineWidth(0.3);
    doc.line(MARGIN, FOOTER_TOP, PAGE_W - MARGIN, FOOTER_TOP);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    setInk(PALETTE.muted);
    doc.text(
      toPdfText(
        `${REX_MEDIA_CONTACT.agencyName} · ${REX_MEDIA_CONTACT.websiteLabel} · ${REX_MEDIA_CONTACT.email} · ${REX_MEDIA_CONTACT.phoneDisplay}`
      ),
      MARGIN,
      FOOTER_TOP + 5.2
    );
    doc.link(MARGIN, FOOTER_TOP + 1.5, 115, 6, { url: REX_MEDIA_CONTACT.websiteUrl });

    setInk(PALETTE.green);
    drawRightText(`Page ${p} of ${totalPages}`, PAGE_W - MARGIN, FOOTER_TOP + 5.2, 7.6, 'bold');
  }

  return {
    filename: 'The_Greenhouse_Coffee_x_Rex_Media_Growth_Proposal.pdf',
    doc,
    pageCount: totalPages,
  };
}

export function downloadProposalPdf(options: ProposalPdfOptions = {}): GeneratedProposalPdf {
  const generated = buildProposalPdf(options);
  if (typeof document !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const pdfBlob = generated.doc.output('blob');
    const blobUrl = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = generated.filename;
    link.rel = 'noopener';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
  } else {
    generated.doc.save(generated.filename);
  }
  return generated;
}

