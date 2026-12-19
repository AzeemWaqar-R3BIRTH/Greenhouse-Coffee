export type CalendarItemFormat = 'reel' | 'static' | 'campaign' | 'collab';

export type CalendarMonthId = '2026-12' | '2027-01' | '2027-02' | '2027-03';

export type CalendarBranchFocus =
  | 'Both Branches (Maskan & Jauhar)'
  | 'Maskan, Gulshan e Iqbal'
  | 'DSH 24/7, Gulistan e Jauhar';

export type StrategicPillar =
  | 'Entertainment & Relatability'
  | 'Product Marketing'
  | 'Lifestyle & Brand Positioning'
  | 'Promotional & Performance Marketing'
  | 'Community & Brand Trust';

export interface ProductionScriptBeat {
  time: string;
  visualAndShoot: string;
  audioAndVo: string;
  onScreenText: string;
}

export interface OnScreenTextOption {
  label: string;
  opening: string;
  closing: string;
}

export interface ProductionTip {
  title: string;
  detail: string;
}

export interface ReelProductionScript {
  heading: string;
  beats: readonly ProductionScriptBeat[];
  textOptionsHeading: string;
  textOptions: readonly OnScreenTextOption[];
  voAlternativesHeading: string;
  voAlternatives: readonly string[];
  proTipsHeading: string;
  proTips: readonly ProductionTip[];
}

export interface CalendarDayEntry {
  dayNumber: number;
  monthId: CalendarMonthId;
  monthShort: 'Dec' | 'Jan' | 'Feb' | 'Mar';
  shortDateLabel: string;
  isoDate: string;
  displayDate: string;
  weekdayName: string;
  shortWeekday: string;
  format: CalendarItemFormat;
  formatCode: string;
  formatLabel: string;
  pillar: StrategicPillar;
  categoryTag: string;
  branchFocus: CalendarBranchFocus;
  audienceSegment: string;
  title: string;
  hook: string;
  reelDescription: string;
  shotList: readonly string[];
  marketingBenefits: readonly string[];
  captionAngle: string;
  locationIntegration: string;
  audioCue: string;
  postTime: string;
  strategicNote?: string;
  paidRecommendation?: string;
  isSavedReference?: boolean;
  keyPointsHeading?: string;
  keyPoints?: readonly string[];
  productionScript?: ReelProductionScript;
}

export interface CalendarMonthMeta {
  id: CalendarMonthId;
  shortLabel: string;
  fullLabel: string;
  dateSpanLabel: string;
  themeNote: string;
}
