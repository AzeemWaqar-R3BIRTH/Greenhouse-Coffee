import type {
  AccountabilityPillar,
  AuditPoint,
  BookingSummaryLine,
  ChapterMeta,
  CompetitorThreatCard,
  CoreServiceItem,
  FunnelStage,
  ImmediateGainItem,
  LocalBuzzPillar,
  OptionalAddOn,
  RoadmapPhase,
  SearchConversionPillar,
} from '../types/proposal';

export const REX_MEDIA_CONTACT = {
  agencyName: 'Rex Media',
  email: 'contact@rexmedia.ae',
  phoneDisplay: '+923102908090',
  phoneHref: 'tel:+923102908090',
  whatsappHref: 'https://wa.me/923102908090',
  websiteUrl: 'https://www.rexmedia.ae',
  websiteLabel: 'www.rexmedia.ae',
} as const;

export const CLIENT_PROFILE = {
  brandName: 'The Greenhouse Coffee',
  cityRegion: 'Gulshan e Iqbal & Gulistan e Jauhar, Karachi',
  industry: 'Specialty Coffee & Workspace Cafe',
  handle: '@thegreenhouse.coffee',
  instagramUrl: 'https://www.instagram.com/thegreenhouse.coffee/',
  websiteLabel: 'thegreenhouse.pk',
  websiteUrl: 'https://thegreenhouse.pk',
  proposalDate: 'December 2026',
  confirmedMonthlyRetainerPkr: 400_000,
  branches: [
    {
      name: 'Maskan, Gulshan e Iqbal',
      hours: '9:00 AM to 3:00 AM',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=The+Greenhouse+Coffee+Maskan+Gulshan-e-Iqbal+Karachi',
      highlights:
        'Spacious road facing interior, laptop charging and docking points, clean restroom access, ample parking, staffed on site security guards, and calm ambience for focused work or small gatherings.',
    },
    {
      name: 'DSH 24/7, Gulistan e Jauhar',
      hours: '9:00 AM to 1:00 AM (24/7 campaign ready)',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=The+Greenhouse+Coffee+DSH+Gulistan-e-Jauhar+Karachi',
      highlights:
        'Neighborhood specialty coffee access serving university students, remote professionals, late night coffee regulars, and residential families across Gulistan e Jauhar.',
    },
  ],
} as const;

export const PROPOSAL_CHAPTERS: ChapterMeta[] = [
  {
    number: '01',
    id: 'chapter-01',
    shortNavLabel: 'Wake Up',
    title: 'The Urgent Wake Up',
    subtitle: 'What delaying costs The Greenhouse Coffee every day across Maskan and Jauhar.',
  },
  {
    number: '02',
    id: 'chapter-02',
    shortNavLabel: 'Audit',
    title: 'Brand Audit & The Revenue Leak',
    subtitle: 'Verified branch strengths to protect alongside the exact commercial leaks Rex Media plugs.',
  },
  {
    number: '03',
    id: 'chapter-03',
    shortNavLabel: 'Rivals',
    title: 'The Competitive Landscape',
    subtitle: 'Five direct Karachi coffee competitors taking neighborhood orders today and how we counter each one.',
  },
  {
    number: '04',
    id: 'chapter-04',
    shortNavLabel: 'Architecture',
    title: 'Core Growth Architecture',
    subtitle: 'Interactive 3D service stack connecting all 8 core services into one accountable footfall engine.',
  },
  {
    number: '05',
    id: 'chapter-05',
    shortNavLabel: 'Search & Web',
    title: 'Search, Google Reviews & Direct Website Conversion',
    subtitle: 'Capturing high intent Google Maps searches, AI recommendations, and direct event bookings.',
  },
  {
    number: '06',
    id: 'chapter-06',
    shortNavLabel: 'Local Buzz',
    title: 'Local Buzz, Promotional Campaigns & Repeat Loyalty',
    subtitle: 'Turning local radius awareness around Gulshan and Jauhar into full margin regulars.',
  },
  {
    number: '07',
    id: 'chapter-07',
    shortNavLabel: 'Roadmap',
    title: '6 Month Execution Roadmap & 3 Pillar Commercial Accountability Framework',
    subtitle: 'Clear operational milestones and commercial measurement tied directly to real cafe sales.',
  },
  {
    number: '08',
    id: 'chapter-08',
    shortNavLabel: 'Investment',
    title: 'Investment, Monthly Deliverables & Order Your Growth Booking',
    subtitle: 'Confirmed PKR 400,000 monthly scope, single column deliverables, and direct booking actions.',
  },
];

export const URGENT_DELAY_COSTS: Array<{ id: string; title: string; detail: string }> = [
  {
    id: 'empty_daytime_tables',
    title: 'Empty Daytime Laptop Tables Every Weekday',
    detail:
      'Every morning and afternoon that students and remote workers in Gulshan e Iqbal and Gulistan e Jauhar do not see your charging docks, ample parking, staffed security, and calm seating, they drive straight to louder franchise chains.',
  },
  {
    id: 'discount_margin_erosion',
    title: 'Margin Erosion From Heavy 50% Discount Dependency',
    detail:
      'When your feed spikes only on deep anniversary markdowns while everyday specialty craft goes untold, you train local buyers to wait for half price promos instead of paying full menu value.',
  },
  {
    id: 'squandered_reach_ceiling',
    title: 'Proven 200K Viral Potential Stalled at 1K to 6K Views',
    detail:
      'Karachi audiences already proved they respond to The Greenhouse Coffee when the story lands. Every month of reactive posting leaves tens of thousands of nearby impressions unclaimed by your branches.',
  },
  {
    id: 'lost_event_and_search_demand',
    title: 'High Ticket Occasion Bookings & Map Searches Slipping to Rivals',
    detail:
      'Every birthday planner, bridal shoot organizer, and late night coffee searcher on Google Maps who finds outdated details or slow DM replies books a competing venue within minutes.',
  },
];

export const IMMEDIATE_BUSINESS_GAINS: ImmediateGainItem[] = [
  {
    id: 'daytime_footfall',
    index: '01',
    title: 'Filled Daytime Work & Study Tables',
    detail:
      'Consistent local reels, saveable facility guides, and radius ads turn your laptop charging, calm space, parking, restrooms, security, and 90 minute work policy into a daily weekday habit.',
    commercialImpact: 'Higher weekday seat utilization across Maskan and Jauhar.',
  },
  {
    id: 'full_margin_orders',
    index: '02',
    title: 'Full Margin Repeat Specialty Orders',
    detail:
      'Specialty bean craft, transparent accessible pricing, and beverage plus pastry pairing creatives attract loyal regulars who return for quality rather than one day 50% off markdowns.',
    commercialImpact: 'Healthier average ticket size and protected beverage margins.',
  },
  {
    id: 'event_booking_pipeline',
    index: '03',
    title: 'Dedicated Small Event & Shoot Enquiries',
    detail:
      'Dedicated lifestyle reels, targeted local occasion campaigns, and fast website inquiry paths convert your spacious aesthetic interiors into intimate birthdays, engagements, and brand shoots.',
    commercialImpact: 'New high value group bookings layered over daily coffee sales.',
  },
  {
    id: 'owner_relief',
    index: '04',
    title: 'Complete Relief From Daily Marketing Chaos',
    detail:
      'Rex Media takes over scripting, shoots, 20 monthly posts, comment and DM monitoring, Meta ads, Google Maps care, website updates, and monthly reporting under one single team.',
    commercialImpact: 'Owners and branch managers focus purely on coffee craft and guest hospitality.',
  },
];

export const AUDIT_STRENGTHS_TO_PROTECT: AuditPoint[] = [
  {
    id: 'strength_space_facilities',
    title: 'Rare Workspace & Comfort Infrastructure',
    detail:
      'Spacious road facing Maskan seating, dedicated laptop charging points, restroom access, ample parking, and on site security guards remove every practical barrier for long daytime visits.',
    urgencyNote: 'Hard to copy physical advantage already paid for in your rent.',
  },
  {
    id: 'strength_value_coffee',
    title: 'Specialty Coffee Quality at Accessible Pricing',
    detail:
      'Authentic specialty beans and barista craft delivered at transparent everyday prices outperform inflated legacy chains on pure value for money.',
    urgencyNote: 'Strongest repeat purchase hook once communicated clearly.',
  },
  {
    id: 'strength_proven_viral_appetite',
    title: 'Validated Local Reel Appetite (200K, 157K & 109K Hits)',
    detail:
      'Public Instagram performance proves Karachi audiences eagerly watch and share authentic Greenhouse Coffee content whenever hooks and pacing connect.',
    urgencyNote: 'Proof that your brand does not lack appeal; it lacks a repeatable production system.',
  },
  {
    id: 'strength_dual_corridor',
    title: 'Dual Neighborhood Coverage & Late Operating Hours',
    detail:
      'Operating Maskan until 3:00 AM and DSH 24/7 in Gulistan e Jauhar gives you unmatched access to university corridors, residential families, and late night coffee culture.',
    urgencyNote: 'Massive local radius catchment ready for targeted capture.',
  },
];

export const AUDIT_REVENUE_LEAKS: AuditPoint[] = [
  {
    id: 'leak_reel_variance',
    title: 'Unpredictable Content Cadence & Reach Dropoff',
    detail:
      'Without a 6 category monthly video system, regular reels sit at 1K to 6K views while trend memes fail to explain why a viewer should physically drive to Maskan or Jauhar today.',
    urgencyNote: 'Rex Media Fix: 12 monthly commercial reels engineered across 6 buying triggers.',
  },
  {
    id: 'leak_hidden_facilities',
    title: 'Core Visit Advantages Buried Off the Main Feed',
    detail:
      'Prospective guests have to dig through story highlights to verify menu pricing, charging points, parking, branch hours, and the 90 minute work policy, causing silent dropoffs before they leave home.',
    urgencyNote: 'Rex Media Fix: 8 saveable monthly static posts and website clarity.',
  },
  {
    id: 'leak_unsegmented_ads',
    title: 'Broad Organic Ceiling & Wasted Ad Impressions',
    detail:
      'Relying only on organic reach or casual post boosts leaks budget outside your real branch catchment and misses warm retargeting of people who already watched your reels.',
    urgencyNote: 'Rex Media Fix: 4 stage Meta radius funnel built around Maskan and Jauhar.',
  },
  {
    id: 'leak_search_web_dm',
    title: 'Unoptimized Google Profiles, Website Friction & Slow DM Capture',
    detail:
      'Searchers typing laptop friendly cafe Gulshan or late night coffee Jauhar, plus warm birthday inquiries in Instagram DMs, slip to faster competitors during busy cafe shifts.',
    urgencyNote: 'Rex Media Fix: Dual GBP optimization, AI GEO FAQs, website care, and DM monitoring.',
  },
];

export const COMPETITOR_MATRIX: CompetitorThreatCard[] = [
  {
    id: 'coffee_wagera',
    name: 'Coffee Wagera',
    zone: 'Gulshan e Iqbal & Karachi Neighborhood Corridors',
    positioning: 'Accessible work friendly local coffee chain',
    whyTheyStealOrders:
      'They market laptop friendliness, neighborhood convenience, and everyday affordability relentlessly, making them the default mental shortcut for students and freelancers looking for a quick work table.',
    clientCounter:
      'Showcase The Greenhouse Coffee spacious road facing interiors, superior calm ambience, ample parking, staffed on site security, transparent specialty pricing, and clean 90 minute work policy across radius ads and local search.',
  },
  {
    id: 'second_cup',
    name: 'Second Cup Coffee',
    zone: 'Major Karachi Commercial Strips & University Catchments',
    positioning: 'Recognized international franchise coffeehouse',
    whyTheyStealOrders:
      'Legacy brand recognition and heavily populated Google Business Profiles capture conservative families, corporate meetings, and late night groups who default to familiar signage.',
    clientCounter:
      'Position The Greenhouse Coffee as the calmer, fresher specialty alternative with better value per cup, modern aesthetic interiors, stronger personal hospitality, and actively managed Google reviews.',
  },
  {
    id: 'gloria_jeans',
    name: 'Gloria Jeans Coffees',
    zone: 'High Traffic Main Roads & Mall Locations',
    positioning: 'Habitual mainstream coffee & dessert chain',
    whyTheyStealOrders:
      'Habitual visibility and combo signage pull evening dessert and iced coffee traffic from nearby residents who simply do not realize a stronger specialty option sits minutes away.',
    clientCounter:
      'Deploy craving led product reels featuring signature espresso drinks paired with Basque cheesecake and croissants, plus transparent price storytelling that highlights far higher craft value.',
  },
  {
    id: 'melbrew',
    name: 'Melbrew Coffee',
    zone: 'Karachi Specialty & Youth Coffee Scene',
    positioning: 'Trend driven iced specialty coffee contender',
    whyTheyStealOrders:
      'High tempo short form visual reels and bold iced drink hooks capture young Karachi scrollers and steal social media mindshare during peak afternoon and late night craving windows.',
    clientCounter:
      'Match and surpass their video momentum with 12 structured monthly reels rooted in your proven 200K reach potential, while winning the physical experience with spacious seating, parking, and group comfort.',
  },
  {
    id: 'drop_coffee',
    name: 'Drop Coffee',
    zone: 'Aesthetic Karachi Specialty Coffee Market',
    positioning: 'Design led specialty cafe attracting Gen Z & creatives',
    whyTheyStealOrders:
      'Cohesive visual branding, clean packaging shots, and lifestyle storytelling earn saves, shares, and aesthetic cafe visits from young groups planning photo friendly hangouts.',
    clientCounter:
      'Elevate The Greenhouse Coffee grid to a unified botanical green and warm stone aesthetic while pairing visual polish with practical neighborhood convenience in Gulshan and Jauhar plus bookable occasion spaces.',
  },
];

export const CORE_SERVICES: CoreServiceItem[] = [
  {
    id: 'reels',
    indexNumber: '01',
    name: '12 Monthly Reels',
    shortName: '12 Monthly Reels',
    classification: 'GROWTH FOCUSED',
    monthlyPricePkr: 135_000,
    deliverableSummary: '12 planned vertical videos every month across 6 commercial pillars',
    problemSolved:
      'Breaks the unpredictable 1K to 6K reel plateau and ends over reliance on 50% discount flyers.',
    rexMediaExecution:
      'Full scripting, scheduled off peak filming, and editing balanced across Product Showcases, Cafe Experience, Customer Education, Behind the Scenes, Customer Lifestyle, and Approved Promotions.',
    commercialOutcome:
      'Consistent local attention around Maskan and Jauhar that drives full margin walk ins and high intent event inquiries.',
    connectedServices: ['static_posts', 'social_management', 'performance_marketing'],
    stationCameraTarget: [-3.4, 0.9, 0.2],
    stationCameraPosition: [-5.1, 2.3, 3.6],
  },
  {
    id: 'static_posts',
    indexNumber: '02',
    name: '8 Static Posts',
    shortName: '8 Static Posts',
    classification: 'GROWTH FOCUSED',
    monthlyPricePkr: 35_000,
    deliverableSummary: '8 saveable graphics and carousels monthly across 4 buying pillars',
    problemSolved:
      'Stops prospective visitors from abandoning their trip because menu prices, parking, or the 90 minute work policy are buried.',
    rexMediaExecution:
      'Cohesive visual graphics covering Product & Menu, Offers & Occasions, Lifestyle & Facilities, and Branch Information.',
    commercialOutcome:
      'Higher saves and WhatsApp forwards among friend groups, stronger pastry add on tickets, and zero seating rule confusion.',
    connectedServices: ['reels', 'social_management', 'website_support'],
    stationCameraTarget: [-2.4, 0.8, 0.4],
    stationCameraPosition: [-3.9, 2.1, 3.6],
  },
  {
    id: 'social_management',
    indexNumber: '03',
    name: 'Social Media Management',
    shortName: 'Social Media Management',
    classification: 'FOUNDATIONAL',
    monthlyPricePkr: 45_000,
    deliverableSummary: 'Complete content calendar, conversion copy, publishing & DM monitoring',
    problemSolved:
      'Eliminates irregular posting and slow inbox replies that silently lose birthday, shoot, and group seating bookings.',
    rexMediaExecution:
      'Monthly calendar planning, facility and value focused captions, scheduling for all 20 feed posts, tactful 90 minute policy framing, and active comment and DM escalation.',
    commercialOutcome:
      'Turns @thegreenhouse.coffee into a disciplined hospitality channel while removing daily inbox management from owners.',
    connectedServices: ['reels', 'static_posts', 'website_support', 'analytics_reporting'],
    stationCameraTarget: [-1.4, 0.8, 0.2],
    stationCameraPosition: [-2.6, 2.2, 3.6],
  },
  {
    id: 'performance_marketing',
    indexNumber: '04',
    name: 'Performance Marketing',
    shortName: 'Performance Marketing',
    classification: 'GROWTH FOCUSED',
    monthlyPricePkr: 60_000,
    deliverableSummary: 'Segmented Meta local radius campaigns & Google Search evaluation',
    problemSolved:
      'Overcomes the organic follower ceiling and stops wasted spend on broad, untracked post boosts outside Gulshan and Jauhar.',
    rexMediaExecution:
      '4 stage Meta campaign architecture (Discover, Consider, Visit or Enquire, Measure & Optimise) targeting nearby students, remote workers, coffee lovers, and event planners, plus Google Search evaluation.',
    commercialOutcome:
      'Predictable local discovery, warm retargeting of engaged reel viewers, and disciplined spend optimization toward real visits and bookings.',
    connectedServices: ['reels', 'website_support', 'analytics_reporting'],
    stationCameraTarget: [-0.4, 0.9, 0.3],
    stationCameraPosition: [-1.0, 2.2, 3.8],
  },
  {
    id: 'seo_local_seo',
    indexNumber: '05',
    name: 'SEO & Local SEO',
    shortName: 'SEO & Local SEO',
    classification: 'FOUNDATIONAL',
    monthlyPricePkr: 40_000,
    deliverableSummary: 'Technical site SEO plus active management of both Google Business Profiles',
    problemSolved:
      'Stops ready to visit Google Maps searchers in Gulshan and Jauhar from defaulting to nearby competitors.',
    rexMediaExecution:
      'Indexing, metadata, mobile speed, and internal link optimization on thegreenhouse.pk alongside accurate hours, facility tags, fresh photos, and genuine review replies for Maskan and Jauhar.',
    commercialOutcome:
      'Compounding organic direction clicks, phone calls, and local walk ins carrying zero marginal advertising cost.',
    connectedServices: ['ai_seo_geo', 'website_support', 'analytics_reporting'],
    stationCameraTarget: [0.6, 0.9, 0.1],
    stationCameraPosition: [0.2, 2.2, 3.8],
  },
  {
    id: 'ai_seo_geo',
    indexNumber: '06',
    name: 'AI SEO & GEO',
    shortName: 'AI SEO & GEO',
    classification: 'STRATEGIC EXPANSION',
    monthlyPricePkr: 35_000,
    deliverableSummary: 'Crawlable FAQs & structured facility data for AI search recommendations',
    problemSolved:
      'Makes your parking, charging docks, accessible specialty pricing, and event hosting readable to AI assistants and generative search.',
    rexMediaExecution:
      'Structured business schema and plain language FAQs targeting affordable specialty coffee Karachi, spacious cafe in Gulshan, laptop friendly cafe, and small birthday spaces (monitored responsibly with no ranking guarantees).',
    commercialOutcome:
      'Early category leadership as younger Karachi customers shift from manual directories to conversational AI recommendations.',
    connectedServices: ['seo_local_seo', 'website_support'],
    stationCameraTarget: [1.6, 0.8, 0.3],
    stationCameraPosition: [1.4, 2.2, 3.8],
  },
  {
    id: 'website_support',
    indexNumber: '07',
    name: 'Website Support & Conversion Care',
    shortName: 'Website Support',
    classification: 'FOUNDATIONAL',
    monthlyPricePkr: 30_000,
    deliverableSummary: 'Live menu & policy updates, visit/event conversion paths & routine tech care',
    problemSolved:
      'Prevents paid ad clicks and Google search visitors from bouncing due to stale prices, broken links, or slow mobile loading.',
    rexMediaExecution:
      'Accurate menu prices, offers, hours, branch amenities, 90 minute work policy, sharpened mobile directions and event inquiry CTAs, plus routine backups, security checks, and speed upkeep.',
    commercialOutcome:
      'Higher visit and inquiry conversion across every marketing channel without paying freelancers for routine website edits.',
    connectedServices: ['performance_marketing', 'seo_local_seo', 'ai_seo_geo', 'analytics_reporting'],
    stationCameraTarget: [2.6, 0.8, 0.4],
    stationCameraPosition: [2.5, 2.1, 3.8],
  },
  {
    id: 'analytics_reporting',
    indexNumber: '08',
    name: 'Analytics & Reporting',
    shortName: 'Analytics & Reporting',
    classification: 'FOUNDATIONAL',
    monthlyPricePkr: 20_000,
    deliverableSummary: 'GA4, Search Console, Meta attribution & cashier/footfall reporting',
    problemSolved:
      'Eliminates guesswork so leadership never wonders whether marketing spend actually moves cafe tables and revenue.',
    rexMediaExecution:
      'Monthly commercial performance reviews connecting GA4, Google Search Console, Google Business Profile insights, Meta campaign actions, event inquiries, offer redemptions, and cashier reported visits.',
    commercialOutcome:
      'Clear executive visibility every month with evidence led budget and creative adjustments.',
    connectedServices: ['performance_marketing', 'seo_local_seo', 'website_support', 'social_management'],
    stationCameraTarget: [3.5, 0.8, 0.2],
    stationCameraPosition: [3.7, 2.1, 3.7],
  },
];

export const SEARCH_CONVERSION_PILLARS: SearchConversionPillar[] = [
  {
    id: 'dual_gbp_reviews',
    index: '01',
    title: 'Dual Google Business Profiles & Review Trust',
    gap: 'When someone searches coffee near me or quiet cafe open late in Gulshan or Jauhar, incomplete photos, unverified hours, or unanswered reviews send them straight to Second Cup or Coffee Wagera.',
    execution:
      'Full management of both Maskan (9:00 AM to 3:00 AM) and DSH 24/7 Gulistan e Jauhar profiles with verified facility attributes, fresh interior and drink photography, holiday hour sync, and genuine timely responses to every guest review.',
    outcome:
      'Higher Google Maps confidence and immediate tap to navigate direction requests with zero per click media spend.',
    bullets: [
      'Synchronized operating hours across Maskan and Jauhar including late night and seasonal notices',
      'Explicit amenity tagging for laptop charging, ample parking, restrooms, and quiet seating',
      'Consistent, hospitable replies to both positive and critical customer reviews',
    ],
  },
  {
    id: 'ai_geo_visibility',
    index: '02',
    title: 'Technical SEO & Generative AI Search Visibility',
    gap: 'Instagram photos cannot be read by Google Search or AI assistants when students and professionals ask for an affordable specialty coffee spot with laptop charging and parking in Gulshan.',
    execution:
      'Technical indexing, metadata, mobile performance tuning, and structured FAQ pages on thegreenhouse.pk clearly documenting beans, pricing tiers, seating space, security, and small event suitability.',
    outcome:
      'Durable organic search discovery across Google and emerging AI answer engines (monitored cleanly with transparent reporting and no fabricated ranking promises).',
    bullets: [
      'Crawlable menu, branch, and occasion pages built around real Karachi search intent',
      'Structured FAQ answers covering pricing value, workspace rules, parking, and group bookings',
      'Ongoing Search Console query monitoring to capture rising neighborhood terms',
    ],
  },
  {
    id: 'direct_web_conversion',
    index: '03',
    title: 'Direct Website Conversion Bridge (thegreenhouse.pk)',
    gap: 'Every reel, Meta ad, and Google profile pushes curious guests to your website. Slow mobile pages, outdated prices, or hidden inquiry buttons waste paid and organic attention.',
    execution:
      'Routine content management keeping menu prices, approved offers, hours, and the 90 minute work policy current, paired with prominent mobile Google Maps direction buttons, event inquiry CTAs, backups, broken link fixes, and security checks.',
    outcome:
      'Your owned website converts digital curiosity directly into physical branch arrivals and booked occasions.',
    bullets: [
      'One tap mobile Google Maps directions split cleanly for Maskan and Gulistan e Jauhar',
      'Dedicated small birthday, intimate engagement, and shoot inquiry pathway',
      'Continuous GA4 tracking, speed hygiene, and routine maintenance included (major rebuilds excluded)',
    ],
  },
];

export const LOCAL_BUZZ_PILLARS: LocalBuzzPillar[] = [
  {
    id: 'six_pillar_reels',
    index: '01',
    title: '6 Pillar Monthly Reel Production Engine',
    focus: '12 Purpose Built Vertical Videos Every Month',
    execution:
      'Balanced monthly calendar across Product Showcases, Cafe Experience, Customer Education, Behind the Scenes, Customer Lifestyle, and Approved Promotional Campaigns so your feed drives appetite and trust simultaneously.',
    customerAction: 'Viewers picture their exact drink, work session, or weekend meetup before leaving home.',
  },
  {
    id: 'four_audience_segments',
    index: '02',
    title: '4 Distinct Neighborhood Audience Angles',
    focus: 'Tailored Creative Around Maskan & Jauhar',
    execution:
      'Dedicated messaging for Students & Remote Workers (charging, quiet seating, 90 minute policy), Specialty Coffee Enthusiasts (bean craft at accessible prices), Friends & Families (ample parking, restrooms, security), and Celebrations & Shoots (aesthetic space bookings).',
    customerAction: 'Each segment sees the exact practical reason The Greenhouse fits their routine.',
  },
  {
    id: 'repeat_loyalty_occasions',
    index: '03',
    title: 'Value Led Promotions & Repeat Guest Loyalty',
    focus: 'Replacing Margin Eroding 50% Discounts',
    execution:
      'Shift from heavy storewide markdowns to smart weekday work hour bundles, coffee plus pastry pairing spotlights, saveable menu guides, and seasonal occasion campaigns that reward repeat visits at healthy margins.',
    customerAction: 'First time visitors become habitual weekday regulars and bring friends for small celebrations.',
  },
];

export const PERFORMANCE_FUNNEL_STAGES: FunnelStage[] = [
  {
    step: 'Stage 01',
    name: 'Discover',
    detail:
      'Deploy value led specialty coffee, spacious workspace, and occasion reels inside targeted local radiuses around Maskan and Gulistan e Jauhar.',
  },
  {
    step: 'Stage 02',
    name: 'Consider',
    detail:
      'Retarget engaged reel viewers and profile visitors with transparent menu pricing, parking and security reassurance, and the clear 90 minute work policy.',
  },
  {
    step: 'Stage 03',
    name: 'Visit or Enquire',
    detail:
      'Drive direct Google Maps direction taps, branch page visits, WhatsApp questions, and small event inquiry submissions while evaluating Google Search demand.',
  },
  {
    step: 'Stage 04',
    name: 'Measure & Optimise',
    detail:
      'Pause weak creatives quickly and reallocate ad budget toward videos generating real direction clicks, offer redemptions, inquiries, and cashier reported visits.',
  },
];

export const SIX_MONTH_ROADMAP: RoadmapPhase[] = [
  {
    id: 'phase_1',
    window: 'Months 1 to 2',
    title: 'Foundation, Audits & Immediate Leak Repair',
    objective: 'Lock down accurate baselines, fix conversion friction, and launch structured production.',
    deliverables: [
      'Complete Historical Instagram Insights, Meta Ads, GA4, Search Console, and technical audit of thegreenhouse.pk',
      'Verify competitor pricing, branch facility details, 90 minute policy framing, and small event permissions',
      'Optimize both Google Business Profiles (Maskan & Jauhar) and align website menus, directions, and event inquiry CTAs',
      'Launch the first 20 monthly posts (12 Reels + 8 Static Posts) and initial local radius Meta discovery campaigns',
    ],
    commercialShift:
      'Eliminates digital guesswork and establishes an unmistakable, trustworthy brand flagship across Instagram, Google Maps, and web.',
  },
  {
    id: 'phase_2',
    window: 'Months 3 to 4',
    title: 'Local Radius Scaling, Retargeting & Search Momentum',
    objective: 'Expand winning creative formats and capture high intent daytime and evening demand.',
    deliverables: [
      'Scale top performing reel hooks across Maskan and Jauhar radiuses while launching warm retargeting sequences',
      'Publish crawlable AI SEO & GEO FAQ architecture covering pricing, laptop facilities, parking, security, and occasions',
      'Activate dedicated small birthday, intimate engagement, and creative shoot inquiry campaigns with fast DM escalation',
      'Evaluate high intent Google Search ads alongside active Google review response growth',
    ],
    commercialShift:
      'Fills quieter weekday work slots, deepens Google Maps direction volume, and creates a steady inbound stream of group inquiries.',
  },
  {
    id: 'phase_3',
    window: 'Months 5 to 6',
    title: 'Repeat Loyalty, Occasion Monetization & Margin Compounding',
    objective: 'Convert acquired neighborhood guests into full margin regulars with lower reliance on paid spikes.',
    deliverables: [
      'Refine creative mix using 4 months of cashier reported visits, redemption logs, and direction click winners',
      'Roll out signature beverage plus bakery pairing campaigns and seasonal value led offers protecting core margins',
      'Expand high converting occasion showcase assets from real hosted celebrations and community moments',
      'Deliver 6 month commercial review mapping attention, local discovery, and real branch sales momentum',
    ],
    commercialShift:
      'Compounding organic Maps trust and repeat guest habits make every rupee of monthly marketing work harder than Month 1.',
  },
];

export const ACCOUNTABILITY_PILLARS: AccountabilityPillar[] = [
  {
    id: 'pillar_attention',
    pillarNumber: 'Pillar 01',
    title: 'Attention',
    headline: 'Consistent local reach and genuine creative resonance across Karachi',
    trackedSignals: [
      'Monthly reel reach distribution across all 6 commercial categories',
      'Post saves, WhatsApp shares, and profile visits on menu and facility graphics',
      'Local radius video engagement and cost per engaged nearby viewer in Meta Ads Manager',
    ],
    decisionUse:
      'Shows which drink showcases, workspace angles, or barista stories hook nearby audiences so production doubles down on winners.',
  },
  {
    id: 'pillar_discovery',
    pillarNumber: 'Pillar 02',
    title: 'Discovery',
    headline: 'High intent search actions when customers are actively ready to visit',
    trackedSignals: [
      'Google Business Profile direction clicks, call taps, and website visits for Maskan and Jauhar',
      'Google Search Console local query impressions, clicks, and indexed FAQ coverage',
      'Website branch page visits, mobile speed health, and direction button clicks in GA4',
    ],
    decisionUse:
      'Identifies which branch needs stronger local photography, review care, search copy, or radius ad reinforcement.',
  },
  {
    id: 'pillar_commercial',
    pillarNumber: 'Pillar 03',
    title: 'Commercial Outcomes Tied to Real Sales',
    headline: 'Direct alignment between digital activity, cafe tables, and real revenue',
    trackedSignals: [
      'Qualified birthday, intimate engagement, and shoot inquiries logged across web and Instagram DMs',
      'Approved campaign offer redemptions and promo code tallies tracked at the counter',
      'Cashier reported branch visits, daytime seat momentum, and POS revenue correlation where available',
    ],
    decisionUse:
      'Keeps every monthly review grounded in actual cafe footfall and sales performance rather than vanity likes alone.',
  },
];

export const OPTIONAL_ADD_ONS: OptionalAddOn[] = [
  {
    id: 'addon_web_rebuild',
    name: 'Major Website Rebuild or Custom Online Ordering Platform',
    scope: 'Full architectural redesign or custom ecommerce web application beyond routine updates and fixes.',
    pricingLabel: 'Custom quotation required.',
  },
  {
    id: 'addon_influencers',
    name: 'External Influencer Collaborations & Large Scale Commercial Productions',
    scope: 'Third party creator fees, paid studio rentals, or out of scope campaign productions.',
    pricingLabel: 'Custom quotation required.',
  },
  {
    id: 'addon_branch_launch',
    name: 'New Branch Expansion Launch Campaign',
    scope: 'Dedicated grand opening launch media, PR coordination, and neighborhood saturation for future outlets.',
    pricingLabel: 'Custom quotation required.',
  },
];

export const ORDER_GROWTH_TICKET_LINES: BookingSummaryLine[] = [
  {
    id: 'ticket_creative',
    serviceName: 'Creative Content Production',
    includedDetail: '12 Monthly Reels & 8 Static Posts (20 Monthly Feed Deliverables)',
  },
  {
    id: 'ticket_social',
    serviceName: 'Social Media Management',
    includedDetail: 'Content Calendar, Conversion Copy, Publishing & Comment/DM Monitoring',
  },
  {
    id: 'ticket_performance',
    serviceName: 'Performance Marketing',
    includedDetail: 'Local Radius Meta Campaigns, Warm Retargeting & Google Search Evaluation',
  },
  {
    id: 'ticket_seo',
    serviceName: 'SEO, Local SEO & AI GEO',
    includedDetail: 'Technical Site SEO, Dual Google Business Profiles, Reviews & Crawlable FAQs',
  },
  {
    id: 'ticket_web',
    serviceName: 'Website Support & Conversion Care',
    includedDetail: 'Menu & Policy Updates, Directions & Event Inquiry CTAs, Routine Tech Maintenance',
  },
  {
    id: 'ticket_analytics',
    serviceName: 'Analytics & Commercial Accountability Reporting',
    includedDetail: 'GA4, Search Console, Ad Attribution & Cashier Reported Visit Reviews',
  },
];

export const CLIENT_RESPONSIBILITIES: string[] = [
  'Monthly approval of content calendars, value led offers, and 90 minute work policy messaging.',
  'Admin access to Instagram Insights, Meta Ads Manager, Google Business Profiles, GA4, and Search Console.',
  'Coordinated off peak cafe floor access for scheduled filming and simple counter redemption or visit logs.',
  'Pre launch verification of competitor pricing, branch facility details, and small event hosting permissions.',
];
