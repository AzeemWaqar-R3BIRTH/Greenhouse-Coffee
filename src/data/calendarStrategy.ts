import type { CalendarMonthMeta, StrategicPillar } from '../types/calendar';

export const CALENDAR_MONTHS: readonly CalendarMonthMeta[] = [
  {
    id: '2026-12',
    shortLabel: 'Dec 2026',
    fullLabel: 'December 2026',
    dateSpanLabel: 'Dec 25 to Dec 31, 2026',
    themeNote: 'Winter Warmth, Comedy Hooks & New Year Launch',
  },
  {
    id: '2027-01',
    shortLabel: 'Jan 2027',
    fullLabel: 'January 2027',
    dateSpanLabel: 'Jan 01 to Jan 31, 2027',
    themeNote: '2027 Lock In, Menu Discovery, Workspace & Venue Positioning',
  },
  {
    id: '2027-02',
    shortLabel: 'Feb 2027',
    fullLabel: 'February 2027',
    dateSpanLabel: 'Feb 01 to Feb 28, 2027',
    themeNote: 'Ramadan Campaigns, Halal Valentine Direction, Brand Story & Memes',
  },
  {
    id: '2027-03',
    shortLabel: 'Mar 2027',
    fullLabel: 'March 2027',
    dateSpanLabel: 'Mar 01 to Mar 31, 2027',
    themeNote: 'Eid Celebrations, Women Day, Jamming Sessions & University Push',
  },
];

export const BRAND_POSITIONING_LINE =
  'Greenhouse Specialty Coffee · More Than Coffee. A Space to Work, Unwind and Connect.';

export const CORE_CONTENT_OBJECTIVES: ReadonlyArray<{
  title: string;
  detail: string;
}> = [
  {
    title: 'Brand Awareness',
    detail: 'Expand local Karachi discovery across Gulshan e Iqbal, Gulistan e Jauhar, and nearby campuses.',
  },
  {
    title: 'Brand Positioning',
    detail: 'Establish Greenhouse as a specialty coffee destination paired with a calm social and working space.',
  },
  {
    title: 'Audience Engagement',
    detail: 'Drive organic shares, comments, saves, and relatable community conversations every week.',
  },
  {
    title: 'Footfall & Sales',
    detail: 'Convert digital attention into real outlet visits, menu orders, event inquiries, and jamming attendance.',
  },
];

export const FIVE_STRATEGIC_PILLARS: ReadonlyArray<{
  pillar: StrategicPillar;
  primaryGoal: string;
  examples: string;
}> = [
  {
    pillar: 'Entertainment & Relatability',
    primaryGoal: 'Reach',
    examples: 'Comedy skits, cafe memes, employee challenges, Gen Z trends, and playful situations.',
  },
  {
    pillar: 'Product Marketing',
    primaryGoal: 'Product Sales',
    examples: 'Menu showcases, hero product graphics, cinematic coffee pours, recipes, and flavor education.',
  },
  {
    pillar: 'Lifestyle & Brand Positioning',
    primaryGoal: 'Brand Image',
    examples: 'Winter vibes, social gatherings, working sessions, branch facilities, and university breaks.',
  },
  {
    pillar: 'Promotional & Performance Marketing',
    primaryGoal: 'Conversions',
    examples: 'New Year offers, Ramadan & Iftar ads, Eid delivery campaigns, battery discounts, and paid Meta ads.',
  },
  {
    pillar: 'Community & Brand Trust',
    primaryGoal: 'Loyalty',
    examples: 'Brand origin story, team greetings, charitable outreach, micro influencers, and Jamming Sessions.',
  },
];

export const MICRO_INFLUENCER_STRATEGY = {
  title: 'Ongoing Micro Influencer Collaborations (Alternate Days)',
  summary:
    'Micro influencer collaborations run across alternate remaining dates between core brand posts throughout all four months, ensuring continuous third party social proof with branch location mentions on almost every post.',
  bullets: [
    'Partner with Karachi food, lifestyle, and university creators whose local engagement matches Greenhouse guests.',
    'Prioritize local audience relevance and authentic conversation quality over raw follower counts.',
    'Host genuine in cafe tasting experiences rather than stiff scripted reads.',
    'Publish via Instagram Collab posts wherever possible to combine organic reach across both profiles.',
    'Require explicit branch tagging (Maskan, Gulshan e Iqbal or DSH 24/7, Gulistan e Jauhar) plus clear directions.',
    'Repurpose top performing approved creator clips inside localized paid media campaigns.',
  ],
} as const;

export const LOCATION_INTEGRATION_MATRIX: ReadonlyArray<{
  contentType: string;
  locationApproach: string;
}> = [
  { contentType: 'Cinematic Product Reels', locationApproach: 'Closing frame lockup + branch details in caption' },
  { contentType: 'Comedy & Meme Reels', locationApproach: 'Caption tag + subtle location sticker without breaking pacing' },
  { contentType: 'Menu Showcases', locationApproach: 'Caption branch list + pinned outlet tags' },
  { contentType: 'Promotional Campaigns', locationApproach: 'Participating branches & timings stated prominently' },
  { contentType: 'Facilities Reels', locationApproach: 'Highlight exact amenities confirmed at the filmed branch' },
  { contentType: 'Location Guidance Reels', locationApproach: 'Full visual street landmark route from main road to doors' },
  { contentType: 'Micro Influencer Collabs', locationApproach: 'Instagram Collab + location tag + verbal or text branch cue' },
  { contentType: 'Event Promotions', locationApproach: 'Exact outlet, date, time, and reservation details' },
];

export const SEASONAL_ALIGNMENT_NOTES: ReadonlyArray<{
  dateItem: string;
  recommendation: string;
}> = [
  {
    dateItem: 'Jan 01, 2027',
    recommendation: 'Full 28 second Desi Chaos to Greenhouse Match Cut production script locked and ready.',
  },
  {
    dateItem: 'Feb 04 to Feb 14',
    recommendation: 'Ramadan overlaps Valentine week in 2027; keep countdowns and Feb 14 warm, halal, and family or friend centered.',
  },
  {
    dateItem: 'Feb 20 → Mar 08',
    recommendation: 'International Women Day falls on March 8; Women Day reel moved to March 8 with a note retained on Feb 20.',
  },
  {
    dateItem: 'Feb 28 & Mar 09 to 11',
    recommendation: 'Eid countdown, Chand Raat, and Eid Mubarak dates remain provisional until official Pakistan moon sighting.',
  },
  {
    dateItem: 'Mar 23, 2027',
    recommendation: 'Pakistan Day static tribute aligned on the national holiday with respectful green and white visual restraint.',
  },
];

export const CAMPAIGN_KPI_TABLE: ReadonlyArray<{
  objective: string;
  kpis: string;
}> = [
  { objective: 'Brand Awareness', kpis: 'Reach, impressions, non follower reach' },
  { objective: 'Engagement', kpis: 'Shares, saves, comments, engagement rate' },
  { objective: 'Product Discovery', kpis: 'Menu inquiries, product focused interactions' },
  { objective: 'Local Discovery', kpis: 'Location clicks, Google Maps direction requests' },
  { objective: 'Footfall', kpis: 'Outlet walk ins, offer & battery discount redemptions' },
  { objective: 'Performance Marketing', kpis: 'Cost per inquiry, cost per order, ROAS' },
  { objective: 'Events & Venues', kpis: 'Jamming Session attendance, birthday & shoot bookings' },
];
