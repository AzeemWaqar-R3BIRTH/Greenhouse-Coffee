import type {
  CalendarBranchFocus,
  CalendarDayEntry,
  CalendarItemFormat,
} from '../data/january2027Calendar';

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
 * January 1, 2027 falls on a Friday (Monday-first offset = 4).
 * January 31, 2027 falls on a Sunday, producing an exact 5 x 7 matrix.
 */
export function buildJanuary2027Matrix(
  days: readonly CalendarDayEntry[]
): CalendarMatrixCell[][] {
  const firstDateOffset = 4; // Mon=0, Tue=1, Wed=2, Thu=3, Fri=4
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
  let stories = 0;
  for (const day of days) {
    if (day.format === 'reel') reels++;
    else if (day.format === 'static') statics++;
    else stories++;
  }
  return {
    totalDays: days.length,
    reels,
    statics,
    stories,
    feedDeliverables: reels + statics,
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
