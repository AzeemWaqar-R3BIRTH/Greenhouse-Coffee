import type {
  CalendarBranchFocus,
  CalendarDayEntry,
  CalendarItemFormat,
  CalendarMonthId,
} from '../types/calendar';

export type CalendarFormatFilter = 'all' | CalendarItemFormat;
export type CalendarBranchFilter = 'all' | 'maskan' | 'jauhar' | 'both';

export const MONDAY_FIRST_WEEKDAYS = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
] as const;

export interface CalendarMatrixCell {
  key: string;
  day: CalendarDayEntry | null;
}

/**
 * Computes Monday-first weekday index (Mon=0 ... Sun=6) for an ISO date string (YYYY-MM-DD).
 */
export function getMondayFirstOffset(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  const utcDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // Sun=0, Mon=1 ... Sat=6
  return (utcDay + 6) % 7;
}

/**
 * Builds a Monday-first 7-column calendar matrix for any contiguous sequence of dates
 * (such as a single month or a partial launch week like Dec 25 to Dec 31, 2026).
 */
export function buildCampaignCalendarMatrix(
  days: readonly CalendarDayEntry[]
): CalendarMatrixCell[][] {
  if (days.length === 0) return [];
  const firstDateOffset = getMondayFirstOffset(days[0].isoDate);
  const cells: CalendarMatrixCell[] = [];

  for (let i = 0; i < firstDateOffset; i++) {
    cells.push({ key: `pad-start-${i}`, day: null });
  }
  for (const day of days) {
    cells.push({ key: day.isoDate, day });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ key: `pad-end-${cells.length}`, day: null });
  }

  const rows: CalendarMatrixCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }
  return rows;
}

export function getDaysForMonth(
  days: readonly CalendarDayEntry[],
  monthId: CalendarMonthId
): CalendarDayEntry[] {
  return days.filter((day) => day.monthId === monthId);
}

export function buildMonthCalendarMatrix(
  days: readonly CalendarDayEntry[],
  monthId: CalendarMonthId
): CalendarMatrixCell[][] {
  return buildCampaignCalendarMatrix(getDaysForMonth(days, monthId));
}

export const buildJanuary2027Matrix = buildCampaignCalendarMatrix;

export function matchesBranchFilter(
  branchFocus: CalendarBranchFocus,
  branchFilter: CalendarBranchFilter
): boolean {
  if (branchFilter === 'all') return true;
  if (branchFilter === 'both') return branchFocus === 'Both Branches (Maskan & Jauhar)';
  if (branchFilter === 'maskan') {
    return (
      branchFocus === 'Maskan, Gulshan e Iqbal' ||
      branchFocus === 'Both Branches (Maskan & Jauhar)'
    );
  }
  return (
    branchFocus === 'DSH 24/7, Gulistan e Jauhar' ||
    branchFocus === 'Both Branches (Maskan & Jauhar)'
  );
}

export function matchesCalendarFilters(
  day: CalendarDayEntry,
  formatFilter: CalendarFormatFilter,
  branchFilter: CalendarBranchFilter
): boolean {
  const formatOk = formatFilter === 'all' || day.format === formatFilter;
  const branchOk = matchesBranchFilter(day.branchFocus, branchFilter);
  return formatOk && branchOk;
}

export function summarizeCalendarCounts(days: readonly CalendarDayEntry[]) {
  let reels = 0;
  let statics = 0;
  let campaigns = 0;
  let collabs = 0;
  for (const day of days) {
    if (day.format === 'reel') reels++;
    else if (day.format === 'static') statics++;
    else if (day.format === 'campaign') campaigns++;
    else collabs++;
  }
  return {
    totalDays: days.length,
    reels,
    statics,
    campaigns,
    collabs,
    brandPosts: reels + statics + campaigns,
  };
}

export function getAdjacentCalendarDay(
  days: readonly CalendarDayEntry[],
  currentIsoDate: string,
  delta: -1 | 1
): CalendarDayEntry | null {
  const idx = days.findIndex((d) => d.isoDate === currentIsoDate);
  if (idx === -1) return null;
  const nextIdx = idx + delta;
  if (nextIdx < 0 || nextIdx >= days.length) return null;
  return days[nextIdx] ?? null;
}
