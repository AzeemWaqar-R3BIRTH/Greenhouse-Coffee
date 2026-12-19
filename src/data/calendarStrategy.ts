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
    dateSpanLabel: 'Jan 01 to Jan 25, 2027',
    themeNote: '2027 Lock In, Saved Menu References, Workspace & Venue Positioning',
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
    dateSpanLabel: 'Mar 01 to Mar 28, 2027',
    themeNote: 'Eid Celebrations, International Women Day, Jamming Sessions & University Push',
  },
];

export const BRAND_POSITIONING_LINE =
  'Greenhouse Specialty Coffee · More Than Coffee. A Space to Work, Unwind and Connect.';

export const CORE_CONTENT_OBJECTIVES: ReadonlyArray<{
  title: string;
  detail: string;
}> = [
  {
    title: 'Experience',
    detail: 'A comfortable place to relax, socialize and spend quality time.',
  },
  {
    title: 'Product',
    detail: 'A specialty coffee destination with an appealing food and beverage menu.',
  },
  {
    title: 'Community',
    detail: 'A welcoming environment for friends, families, students and professionals.',
  },
  {
    title: 'Accessibility',
    detail: 'Convenient locations and facilities that give customers practical reasons to visit.',
  },
];

export const FIVE_STRATEGIC_PILLARS: ReadonlyArray<{
  pillar: StrategicPillar;
  primaryGoal: string;
  examples: string;
}> = [
  {
    pillar: 'Entertainment & Relatability',
    primaryGoal: 'Reach & Engagement',
    examples: 'Comedy skits, memes, employee interactions, Gen Z trends and humorous situations.',
  },
  {
    pillar: 'Product Marketing',
    primaryGoal: 'Product Awareness & Sales',
    examples: 'Menu showcases, hero products, cinematic coffee reels, recipes and product education.',
  },
  {
    pillar: 'Lifestyle & Brand Positioning',
    primaryGoal: 'Brand Image',
    examples: 'Winter vibes, social gatherings, working sessions, facilities and customer experiences.',
  },
  {
    pillar: 'Promotional & Performance Marketing',
    primaryGoal: 'Conversions',
    examples: 'New Year offers, Ramadan campaigns, Eid promotions, discounts and paid advertisements.',
  },
  {
    pillar: 'Community & Brand Trust',
    primaryGoal: 'Loyalty',
    examples: 'Brand story, employee features, charitable initiatives, influencers and Jamming Sessions.',
  },
];

export const MICRO_INFLUENCER_STRATEGY = {
  title: 'Ongoing Micro Influencer Collaborations',
  summary:
    'Micro influencer collaborations will be integrated throughout the campaign, preferably on alternative dates between planned brand content pieces. Every collaboration should tag the specific outlet, add its location and provide clear visit information.',
  bullets: [
    'Collaborate with Karachi based food, lifestyle and university creators.',
    'Prioritize audience relevance, local following and engagement quality over follower count alone.',
    'Arrange authentic product experiences and encourage creators to showcase the actual café atmosphere.',
    'Use Instagram Collab posts wherever possible to extend brand reach beyond existing followers.',
    'Repurpose approved creator content for additional promotional activities, subject to creator permissions.',
    'Tag the specific outlet (Maskan, Gulshan e Iqbal or Darul Sehat Hospital Outlet, Gulistan e Jauhar) on every collaboration.',
  ],
} as const;

export const LOCATION_INTEGRATION_MATRIX: ReadonlyArray<{
  contentType: string;
  locationApproach: string;
}> = [
  {
    contentType: 'Cinematic product reels',
    locationApproach: 'Saved reference; location in caption where suitable',
  },
  {
    contentType: 'Comedy reels',
    locationApproach: 'Caption or subtle location tag',
  },
  {
    contentType: 'Menu showcases',
    locationApproach: 'Saved Instagram reference',
  },
  {
    contentType: 'Promotional campaigns',
    locationApproach: 'Clearly display participating branches',
  },
  {
    contentType: 'Facilities reels',
    locationApproach: 'Feature branch specific facilities',
  },
  {
    contentType: 'Location reels',
    locationApproach: 'Full visual route guidance',
  },
  {
    contentType: 'Influencer collaborations',
    locationApproach: 'Location tag and outlet mention',
  },
  {
    contentType: 'Event promotions',
    locationApproach: 'Branch, date and time',
  },
];

export const SEASONAL_ALIGNMENT_NOTES: ReadonlyArray<{
  dateItem: string;
  recommendation: string;
}> = [
  {
    dateItem: '1 January 2027',
    recommendation:
      'Follows the previously planned Desi Chaos to Greenhouse Match Cut 28 second script already stored in the calendar.',
  },
  {
    dateItem: '4 Feb to 14 Feb 2027',
    recommendation:
      "Ramadan is expected to overlap with Valentine's Day in 2027; adopt a tasteful, culturally respectful direction focused on appreciation and togetherness.",
  },
  {
    dateItem: '20 Feb → 8 March 2027',
    recommendation:
      "Calendar Correction: International Women's Day is observed on 8 March. Campaign moved to 8 March 2027.",
  },
  {
    dateItem: 'Ramadan, Eid ul Fitr & Chand Raat',
    recommendation:
      'Seasonal dates should be reconfirmed before scheduling because Islamic calendar dates depend on moon sighting in Pakistan. Branch specific details, availability and operating hours should also be confirmed before publication.',
  },
  {
    dateItem: '23 March 2027',
    recommendation:
      'Pakistan Day static tribute aligned on the national holiday with respectful green and white design restraint.',
  },
];

export const CAMPAIGN_KPI_TABLE: ReadonlyArray<{
  objective: string;
  kpis: string;
}> = [
  { objective: 'Brand Awareness', kpis: 'Reach, impressions, non follower reach' },
  { objective: 'Engagement', kpis: 'Shares, saves, comments, engagement rate' },
  { objective: 'Product Discovery', kpis: 'Menu enquiries, product interactions' },
  { objective: 'Local Discovery', kpis: 'Location clicks, direction requests' },
  { objective: 'Physical Footfall', kpis: 'Customer visits, offer redemptions' },
  { objective: 'Paid Advertising', kpis: 'Cost per enquiry, cost per order, ROAS' },
  { objective: 'Events', kpis: 'Registrations, bookings, attendance' },
];
