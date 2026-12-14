export type ServiceClassification = 'FOUNDATIONAL' | 'GROWTH FOCUSED' | 'STRATEGIC EXPANSION';

export type ServiceId =
  | 'reels'
  | 'static_posts'
  | 'social_management'
  | 'performance_marketing'
  | 'seo_local_seo'
  | 'ai_seo_geo'
  | 'website_support'
  | 'analytics_reporting';

export interface ChapterMeta {
  number: string;
  id: string;
  shortNavLabel: string;
  title: string;
  subtitle: string;
}

export interface ImmediateGainItem {
  id: string;
  index: string;
  title: string;
  detail: string;
  commercialImpact: string;
}

export interface AuditPoint {
  id: string;
  title: string;
  detail: string;
  urgencyNote: string;
}

export interface CompetitorThreatCard {
  id: string;
  name: string;
  zone: string;
  positioning: string;
  whyTheyStealOrders: string;
  clientCounter: string;
}

export interface CoreServiceItem {
  id: ServiceId;
  indexNumber: string;
  name: string;
  shortName: string;
  classification: ServiceClassification;
  monthlyPricePkr: number;
  deliverableSummary: string;
  problemSolved: string;
  rexMediaExecution: string;
  commercialOutcome: string;
  connectedServices: ServiceId[];
  stationCameraTarget: [number, number, number];
  stationCameraPosition: [number, number, number];
}

export interface SearchConversionPillar {
  id: string;
  index: string;
  title: string;
  gap: string;
  execution: string;
  outcome: string;
  bullets: string[];
}

export interface LocalBuzzPillar {
  id: string;
  index: string;
  title: string;
  focus: string;
  execution: string;
  customerAction: string;
}

export interface FunnelStage {
  step: string;
  name: string;
  detail: string;
}

export interface RoadmapPhase {
  id: string;
  window: string;
  title: string;
  objective: string;
  deliverables: string[];
  commercialShift: string;
}

export interface AccountabilityPillar {
  id: string;
  pillarNumber: string;
  title: string;
  headline: string;
  trackedSignals: string[];
  decisionUse: string;
}

export interface OptionalAddOn {
  id: string;
  name: string;
  scope: string;
  pricingLabel: 'Custom quotation required.';
}

export interface BookingSummaryLine {
  id: string;
  serviceName: string;
  includedDetail: string;
}
