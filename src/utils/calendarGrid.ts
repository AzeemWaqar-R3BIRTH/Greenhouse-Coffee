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
  isoDate: string | null;
  dayNumber: number | null;
  monthShort: 'Dec' | 'Jan' | 'Feb' | 'Mar' | null;
  day: CalendarDayEntry | null;
  gapNote?: string;
}

const MONTH_SPANS: Record<
  CalendarMonthId,
  { year: number; month: number; monthShort: 'Dec' | 'Jan' | 'Feb' | 'Mar'; startDay: number; endDay: number }
> = {
  '2026-12': { year: 2026, month: 12, monthShort: 'Dec', startDay: 25, endDay: 31 },
  '2027-01': { year: 2027, month: 1, monthShort: 'Jan', startDay: 1, endDay: 31 },
  '2027-02': { year: 2027, month: 2, monthShort: 'Feb', startDay: 1, endDay: 28 },
  '2027-03': { year: 2027, month: 3, monthShort: 'Mar', startDay: 1, endDay: 31 },
};

const GAP_DATE_NOTES: Partial<Record<string, string>> = {
  '2027-02-20': "Women's Day moved to Mar 08",
};

/**
 * Computes Monday first weekday index (Mon=0 ... Sun=6) for an ISO date string (YYYY-MM-DD).
 */
export function getMondayFirstOffset(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  const utcDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // Sun=0, Mon=1 ... Sat=6
  return (utcDay + 6) % 7;
}

export function getDaysForMonth(
  days: readonly CalendarDayEntry[],
  monthId: CalendarMonthId
): CalendarDayEntry[] {
  return days.filter((day) => day.monthId === monthId);
}

/**
 * Returns total calendar days spanned by a month tab (used to report open gap days accurately).
 */
export function getCalendarDaySpanCount(monthId: CalendarMonthId): number {
  const span = MONTH_SPANS[monthId];
  return span.endDay - span.startDay + 1;
}

/**
 * Builds a Monday first 7 column calendar matrix across all real calendar dates of the month,
 * placing scheduled posts on their exact dates and preserving open gap cells on unscheduled dates.
 */
export function buildMonthCalendarMatrix(
  days: readonly CalendarDayEntry[],
  monthId: CalendarMonthId
): CalendarMatrixCell[][] {
  const span = MONTH_SPANS[monthId];
  const byIso = new Map<string, CalendarDayEntry>();
  for (const entry of days) {
    if (entry.monthId === monthId) {
      byIso.set(entry.isoDate, entry);
    }
  }

  const mm = String(span.month).padStart(2, '0');
  const firstIso = `${span.year}-${mm}-${String(span.startDay).padStart(2, '0')}`;
  const firstDateOffset = getMondayFirstOffset(firstIso);

  const cells: CalendarMatrixCell[] = [];
  for (let i = 0; i < firstDateOffset; i++) {
    cells.push({
      key: `pad-start-${monthId}-${i}`,
      isoDate: null,
      dayNumber: null,
      monthShort: null,
      day: null,
    });
  }

  for (let d = span.startDay; d <= span.endDay; d++) {
    const isoDate = `${span.year}-${mm}-${String(d).padStart(2, '0')}`;
    const entry = byIso.get(isoDate) ?? null;
    cells.push({
      key: isoDate,
      isoDate,
      dayNumber: d,
      monthShort: span.monthShort,
      day: entry,
      gapNote: entry ? undefined : GAP_DATE_NOTES[isoDate],
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({
      key: `pad-end-${monthId}-${cells.length}`,
      isoDate: null,
      dayNumber: null,
      monthShort: null,
      day: null,
    });
  }

  const rows: CalendarMatrixCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }
  return rows;
}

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

export function summarizeCalendarCounts(
  days: readonly CalendarDayEntry[],
  monthId?: CalendarMonthId
) {
  let reels = 0;
  let statics = 0;
  let campaigns = 0;
  for (const day of days) {
    if (day.format === 'reel') reels++;
    else if (day.format === 'static') statics++;
    else if (day.format === 'campaign') campaigns++;
  }
  const scheduledPosts = reels + statics + campaigns;
  const totalCalendarDays = monthId
    ? getCalendarDaySpanCount(monthId)
    : getCalendarDaySpanCount('2026-12') +
      getCalendarDaySpanCount('2027-01') +
      getCalendarDaySpanCount('2027-02') +
      getCalendarDaySpanCount('2027-03');
  const openGapDays = Math.max(0, totalCalendarDays - scheduledPosts);
  return {
    totalDays: scheduledPosts,
    scheduledPosts,
    brandPosts: scheduledPosts,
    reels,
    statics,
    campaigns,
    openGapDays,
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
