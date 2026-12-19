import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  Film,
  Image as ImageIcon,
  Megaphone,
} from 'lucide-react';
import {
  CALENDAR_MONTHS,
  CAMPAIGN_CALENDAR_DAYS,
  type CalendarDayEntry,
  type CalendarMonthId,
} from '../data/january2027Calendar';
import {
  buildMonthCalendarMatrix,
  type CalendarBranchFilter,
  type CalendarFormatFilter,
  getAdjacentCalendarDay,
  getDaysForMonth,
  matchesCalendarFilters,
  MONDAY_FIRST_WEEKDAYS,
  summarizeCalendarCounts,
} from '../utils/calendarGrid';
import { CalendarDayModal } from './CalendarDayModal';
import { CalendarStrategyOverview } from './CalendarStrategyOverview';

interface ContentCalendarTabProps {
  onBackToProposal: () => void;
}

const BRANCH_FILTER_OPTIONS: ReadonlyArray<{ id: CalendarBranchFilter; label: string }> = [
  { id: 'all', label: 'All Branches' },
  { id: 'maskan', label: 'Maskan' },
  { id: 'jauhar', label: 'Gulistan e Jauhar' },
];

export function ContentCalendarTab({ onBackToProposal }: ContentCalendarTabProps) {
  const [activeMonthId, setActiveMonthId] = useState<CalendarMonthId>('2026-12');
  const [formatFilter, setFormatFilter] = useState<CalendarFormatFilter>('all');
  const [branchFilter, setBranchFilter] = useState<CalendarBranchFilter>('all');
  const [selectedDay, setSelectedDay] = useState<CalendarDayEntry | null>(null);

  const totalCounts = useMemo(() => summarizeCalendarCounts(CAMPAIGN_CALENDAR_DAYS), []);

  const activeMonthMeta = useMemo(
    () => CALENDAR_MONTHS.find((m) => m.id === activeMonthId) ?? CALENDAR_MONTHS[0],
    [activeMonthId]
  );

  const monthDays = useMemo(
    () => getDaysForMonth(CAMPAIGN_CALENDAR_DAYS, activeMonthId),
    [activeMonthId]
  );

  const monthCounts = useMemo(
    () => summarizeCalendarCounts(monthDays, activeMonthId),
    [monthDays, activeMonthId]
  );

  const matrixRows = useMemo(
    () => buildMonthCalendarMatrix(CAMPAIGN_CALENDAR_DAYS, activeMonthId),
    [activeMonthId]
  );

  const formatFilterOptions = useMemo<
    ReadonlyArray<{ id: CalendarFormatFilter; label: string }>
  >(
    () => [
      { id: 'all', label: `All Scheduled (${monthCounts.scheduledPosts})` },
      { id: 'reel', label: `Reels (${monthCounts.reels})` },
      { id: 'static', label: `Static (${monthCounts.statics})` },
      { id: 'campaign', label: `Paid Ads (${monthCounts.campaigns})` },
    ],
    [monthCounts]
  );

  const filteredMobileDays = useMemo(
    () =>
      monthDays.filter((day) => matchesCalendarFilters(day, formatFilter, branchFilter)),
    [monthDays, formatFilter, branchFilter]
  );

  const prevDay = selectedDay
    ? getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, selectedDay.isoDate, -1)
    : null;
  const nextDay = selectedDay
    ? getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, selectedDay.isoDate, 1)
    : null;

  const handleSelectDay = (day: CalendarDayEntry) => {
    setSelectedDay(day);
    if (day.monthId !== activeMonthId) {
      setActiveMonthId(day.monthId);
    }
  };

  return (
    <section
      id="content-calendar-jan-2027"
      aria-labelledby="heading-jan-2027-calendar"
      className="bg-[#F2EFE9] border-b border-[#093B32]/14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-11">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#093B32]/16">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A522C]">
              4 Month Content Strategy &amp; Execution Plan · Dec 25, 2026 to Mar 28, 2027
            </p>
            <h1
              id="heading-jan-2027-calendar"
              className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#093B32] leading-[1.08]"
            >
              Greenhouse Interactive Content Calendar
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#33433D]">
              Follows the exact scheduled timeline with intentional breathing room between posting
              dates. Click any scheduled date to open the full creative concept, execution plan,
              marketing benefits, CTA, location integration, and strategic notes; open gap dates
              remain flexible for ongoing micro influencer collaborations.
            </p>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={onBackToProposal}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#093B32]/28 bg-[#FAF8F4] px-4 py-2.5 min-h-[44px] text-xs font-semibold text-[#093B32] hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Return to Proposal</span>
            </button>
          </div>
        </div>

        {/* 4 Month Switcher Bar */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Campaign Months"
            className="grid grid-cols-2 sm:inline-flex items-center gap-1.5 rounded-xl border border-[#093B32]/18 bg-[#FAF8F4] p-1.5"
          >
            {CALENDAR_MONTHS.map((month) => {
              const active = month.id === activeMonthId;
              const mCounts = summarizeCalendarCounts(
                getDaysForMonth(CAMPAIGN_CALENDAR_DAYS, month.id)
              );
              return (
                <button
                  key={month.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`month-tab-${month.id}`}
                  onClick={() => setActiveMonthId(month.id)}
                  className={`rounded-lg px-3.5 py-2 min-h-[42px] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer flex items-center justify-center gap-2 ${
                    active
                      ? 'bg-[#093B32] text-[#FAF8F4] shadow-xs'
                      : 'text-[#24322D] hover:bg-[#093B32]/8'
                  }`}
                >
                  <span>{month.shortLabel}</span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      active ? 'text-[#FFCA28]' : 'text-[#7A522C]'
                    }`}
                  >
                    {mCounts.brandPosts}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="text-xs text-[#33433D]">
            <span className="font-semibold text-[#093B32]">{activeMonthMeta.fullLabel}:</span>{' '}
            <span>{activeMonthMeta.themeNote}</span>
          </div>
        </div>

        {/* Clean Unboxed Campaign Summary Strip */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-xl border border-[#093B32]/16 bg-[#FAF8F4] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A522C]">
              Brand Reels
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#093B32] tabular-nums">
              {monthCounts.reels}
              <span className="ml-1.5 font-mono text-xs font-medium text-[#4A5A54]">
                / {totalCounts.reels} total
              </span>
            </p>
            <p className="mt-0.5 text-xs text-[#4A5A54]">Comedy, cinema, craft &amp; location</p>
          </div>
          <div className="rounded-xl border border-[#093B32]/16 bg-[#FAF8F4] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A522C]">
              Static Posts
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#093B32] tabular-nums">
              {monthCounts.statics}
              <span className="ml-1.5 font-mono text-xs font-medium text-[#4A5A54]">
                / {totalCounts.statics} total
              </span>
            </p>
            <p className="mt-0.5 text-xs text-[#4A5A54]">Offers, menus &amp; seasonal posts</p>
          </div>
          <div className="rounded-xl border border-[#093B32]/16 bg-[#FAF8F4] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A522C]">
              Paid Ad Campaigns
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#093B32] tabular-nums">
              {monthCounts.campaigns}
              <span className="ml-1.5 font-mono text-xs font-medium text-[#4A5A54]">
                / {totalCounts.campaigns} total
              </span>
            </p>
            <p className="mt-0.5 text-xs text-[#4A5A54]">Ramadan, Eid, Jamming &amp; campus</p>
          </div>
          <div
            className="rounded-xl border border-[#093B32]/16 bg-[#093B32] p-4 text-[#FAF8F4]"
            data-cursor-theme="dark"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFCA28]">
              Open Gap Dates
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#FAF8F4] tabular-nums">
              {monthCounts.openGapDays}
              <span className="ml-1.5 font-mono text-xs font-medium text-[#FAF8F4]/72">
                / {totalCounts.openGapDays} total
              </span>
            </p>
            <p className="mt-0.5 text-xs text-[#FAF8F4]/78">Breathing room &amp; flexible collabs</p>
          </div>
        </div>

        {/* Interactive Filter Toolbar */}
        <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-xl border border-[#093B32]/16 bg-[#FAF8F4] p-3 sm:p-4">
          <div
            role="group"
            aria-label="Filter calendar by content format"
            className="flex flex-wrap items-center gap-1.5"
          >
            {formatFilterOptions.map((option) => {
              const active = formatFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setFormatFilter(option.id)}
                  className={`rounded-lg px-3 py-2 min-h-[40px] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#093B32] text-[#FAF8F4]'
                      : 'bg-transparent text-[#283B35] hover:bg-[#093B32]/8'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Filter calendar by branch"
            className="flex flex-wrap items-center gap-1.5 border-t lg:border-t-0 lg:border-l border-[#093B32]/12 pt-2.5 lg:pt-0 lg:pl-3"
          >
            {BRANCH_FILTER_OPTIONS.map((option) => {
              const active = branchFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setBranchFilter(option.id)}
                  className={`rounded-lg px-3 py-2 min-h-[40px] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#7A522C] text-[#FAF8F4]'
                      : 'bg-transparent text-[#384641] hover:bg-[#7A522C]/10'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop 7 Column Calendar Matrix (Monday First) */}
        <div
          data-testid="jan-2027-desktop-grid"
          className="hidden md:block mt-6 rounded-2xl border border-[#093B32]/18 bg-[#FAF8F4] p-4 lg:p-5"
        >
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#093B32]/12">
            <h2 className="font-display text-lg font-bold text-[#093B32]">
              {activeMonthMeta.fullLabel}
            </h2>
            <p className="text-xs text-[#4A5A54]">
              {activeMonthMeta.dateSpanLabel} · {monthCounts.scheduledPosts} scheduled posts &amp;{' '}
              {monthCounts.openGapDays} open gap {monthCounts.openGapDays === 1 ? 'date' : 'dates'}
            </p>
          </div>

          <div className="grid grid-cols-7 gap-2.5 pb-2.5">
            {MONDAY_FIRST_WEEKDAYS.map((weekday) => (
              <div
                key={weekday}
                className="px-2 text-xs font-bold uppercase tracking-[0.14em] text-[#7A522C]"
              >
                {weekday}
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            {matrixRows.map((row, rowIndex) => (
              <div key={`${activeMonthId}-week-${rowIndex}`} className="grid grid-cols-7 gap-2.5">
                {row.map((cell) => {
                  if (!cell.isoDate) {
                    return (
                      <div
                        key={cell.key}
                        aria-hidden="true"
                        className="min-h-[144px] rounded-xl border border-[#093B32]/6 bg-[#F2EFE9]/45"
                      />
                    );
                  }

                  if (!cell.day) {
                    return (
                      <div
                        key={cell.key}
                        data-testid={`calendar-gap-${cell.isoDate}`}
                        aria-label={`${cell.monthShort} ${String(cell.dayNumber).padStart(2, '0')} · Open gap date`}
                        className="flex min-h-[144px] flex-col justify-between rounded-xl border border-dashed border-[#093B32]/16 bg-[#F6F3EC]/70 p-3 text-left"
                      >
                        <span className="font-mono text-xs font-semibold text-[#6E7D77] tabular-nums">
                          <span className="text-[10px] uppercase tracking-[0.06em] mr-1">
                            {cell.monthShort}
                          </span>
                          {String(cell.dayNumber).padStart(2, '0')}
                        </span>
                        <p className="text-[11px] leading-snug text-[#6E7D77]">
                          {cell.gapNote ?? 'Open date'}
                        </p>
                      </div>
                    );
                  }

                  const day = cell.day;
                  const matches = matchesCalendarFilters(day, formatFilter, branchFilter);
                  const isSelected = selectedDay?.isoDate === day.isoDate;

                  const cardSurfaceClass =
                    day.format === 'campaign'
                      ? 'border-[#C88A1E]/55 bg-[#FDF7E7] hover:bg-[#FAF0D6] hover:border-[#9E6B10]'
                      : day.format === 'reel'
                        ? 'border-[#093B32]/30 bg-[#EDF3F0]/75 hover:bg-[#E2ECE7] hover:border-[#093B32]'
                        : 'border-[#7A522C]/30 bg-[#FBF6EE] hover:bg-[#F7EFE2] hover:border-[#7A522C]';

                  const codeColorClass =
                    day.format === 'campaign'
                      ? 'text-[#9E6B10]'
                      : day.format === 'reel'
                        ? 'text-[#093B32]'
                        : 'text-[#7A522C]';

                  return (
                    <button
                      key={day.isoDate}
                      type="button"
                      data-testid={`calendar-day-${day.isoDate}`}
                      onClick={() => handleSelectDay(day)}
                      aria-label={`${day.displayDate} · ${day.formatLabel} · ${day.title}`}
                      className={`group flex min-h-[144px] flex-col justify-between rounded-xl border p-3 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#093B32] ${cardSurfaceClass} ${
                        isSelected ? 'ring-2 ring-[#093B32] ring-offset-1' : ''
                      } ${matches ? 'opacity-100' : 'opacity-28 hover:opacity-85'}`}
                    >
                      <div className="flex items-baseline justify-between gap-1.5">
                        <span className="font-mono text-sm font-bold text-[#093B32] tabular-nums">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#7A522C] mr-1">
                            {day.monthShort}
                          </span>
                          {String(day.dayNumber).padStart(2, '0')}
                        </span>
                        <span
                          className={`font-mono text-[10px] font-bold tracking-[0.05em] ${codeColorClass}`}
                        >
                          {day.formatCode}
                        </span>
                      </div>

                      <p className="mt-2 text-xs font-semibold leading-snug text-[#14201C] line-clamp-3 group-hover:text-[#093B32]">
                        {day.title}
                      </p>

                      <div className="mt-2 pt-2 border-t border-[#093B32]/10 flex items-center justify-between gap-1 text-[10px] text-[#4A5A54]">
                        <span className="truncate">{day.categoryTag}</span>
                        {day.format === 'campaign' ? (
                          <Megaphone className="w-3 h-3 text-[#9E6B10] shrink-0" />
                        ) : day.format === 'reel' ? (
                          <Film className="w-3 h-3 text-[#093B32] shrink-0" />
                        ) : (
                          <ImageIcon className="w-3 h-3 text-[#7A522C] shrink-0" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Mobile & Small Tablet Chronological Card Grid */}
        <div
          data-testid="jan-2027-mobile-list"
          className="md:hidden mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {filteredMobileDays.map((day) => {
            const cardSurfaceClass =
              day.format === 'campaign'
                ? 'border-[#C88A1E]/50 bg-[#FDF7E7]'
                : day.format === 'reel'
                  ? 'border-[#093B32]/28 bg-[#FAF8F4]'
                  : 'border-[#7A522C]/28 bg-[#FBF6EE]';

            return (
              <button
                key={day.isoDate}
                type="button"
                data-testid={`calendar-mobile-day-${day.isoDate}`}
                onClick={() => handleSelectDay(day)}
                className={`rounded-xl border p-4 text-left transition-colors cursor-pointer min-h-[112px] flex flex-col justify-between ${cardSurfaceClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-[#093B32] tabular-nums">
                      {day.displayDate} · {day.shortWeekday}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#7A522C]">
                      {day.formatCode}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-base font-bold text-[#14201C] leading-snug">
                    {day.title}
                  </h2>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#093B32]/10 flex items-center justify-between gap-2 text-xs text-[#4A5A54]">
                  <span className="truncate">{day.categoryTag}</span>
                  <span className="font-semibold text-[#093B32] shrink-0">Open Brief</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Full Strategy & Governance Overview Below Calendar */}
        <CalendarStrategyOverview />
      </div>

      {/* Interactive Brief Modal */}
      {selectedDay && (
        <CalendarDayModal
          selectedDay={selectedDay}
          prevDay={prevDay}
          nextDay={nextDay}
          onSelectDay={handleSelectDay}
          onClose={() => setSelectedDay(null)}
        />
      )}
    </section>
  );
}
