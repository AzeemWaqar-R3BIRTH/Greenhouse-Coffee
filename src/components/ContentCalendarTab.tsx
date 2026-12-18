import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Film,
  Image as ImageIcon,
  MapPin,
  Sparkles,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import {
  JAN_2027_CALENDAR_DAYS,
  type CalendarDayEntry,
} from '../data/january2027Calendar';
import {
  buildJanuary2027Matrix,
  type CalendarBranchFilter,
  type CalendarFormatFilter,
  getAdjacentCalendarDay,
  matchesCalendarFilters,
  MONDAY_FIRST_WEEKDAYS,
  summarizeCalendarCounts,
} from '../utils/calendarGrid';

interface ContentCalendarTabProps {
  onBackToProposal: () => void;
}

const FORMAT_FILTER_OPTIONS: ReadonlyArray<{ id: CalendarFormatFilter; label: string }> = [
  { id: 'all', label: 'All 31 Days' },
  { id: 'reel', label: '12 Feed Reels' },
  { id: 'static', label: '8 Static Posts' },
  { id: 'story', label: '11 Story Reels' },
];

const BRANCH_FILTER_OPTIONS: ReadonlyArray<{ id: CalendarBranchFilter; label: string }> = [
  { id: 'all', label: 'All Branches' },
  { id: 'maskan', label: 'Maskan' },
  { id: 'jauhar', label: 'Gulistan e Jauhar' },
];

export function ContentCalendarTab({ onBackToProposal }: ContentCalendarTabProps) {
  const [formatFilter, setFormatFilter] = useState<CalendarFormatFilter>('all');
  const [branchFilter, setBranchFilter] = useState<CalendarBranchFilter>('all');
  const [selectedDay, setSelectedDay] = useState<CalendarDayEntry | null>(null);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const counts = useMemo(() => summarizeCalendarCounts(JAN_2027_CALENDAR_DAYS), []);
  const matrixRows = useMemo(() => buildJanuary2027Matrix(JAN_2027_CALENDAR_DAYS), []);

  const filteredMobileDays = useMemo(
    () =>
      JAN_2027_CALENDAR_DAYS.filter((day) =>
        matchesCalendarFilters(day, formatFilter, branchFilter)
      ),
    [formatFilter, branchFilter]
  );

  const prevDay = selectedDay
    ? getAdjacentCalendarDay(JAN_2027_CALENDAR_DAYS, selectedDay.isoDate, -1)
    : null;
  const nextDay = selectedDay
    ? getAdjacentCalendarDay(JAN_2027_CALENDAR_DAYS, selectedDay.isoDate, 1)
    : null;

  useEffect(() => {
    setCopiedBrief(false);
  }, [selectedDay?.isoDate]);

  useEffect(() => {
    if (!selectedDay) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedDay(null);
      } else if (event.key === 'ArrowLeft') {
        const previous = getAdjacentCalendarDay(JAN_2027_CALENDAR_DAYS, selectedDay.isoDate, -1);
        if (previous) setSelectedDay(previous);
      } else if (event.key === 'ArrowRight') {
        const following = getAdjacentCalendarDay(JAN_2027_CALENDAR_DAYS, selectedDay.isoDate, 1);
        if (following) setSelectedDay(following);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedDay]);

  const handleCopyBrief = async () => {
    if (!selectedDay) return;
    const baseLines = [
      `${selectedDay.displayDate} (${selectedDay.weekdayName}) · ${selectedDay.formatLabel}`,
      `Title: ${selectedDay.title}`,
      `Pillar: ${selectedDay.pillar}`,
      `Branch Focus: ${selectedDay.branchFocus}`,
      `Audience: ${selectedDay.audienceSegment}`,
      `Posting Window: ${selectedDay.postTime}`,
      '',
      `3 Second Hook: ${selectedDay.hook}`,
      `Reel Description: ${selectedDay.reelDescription}`,
    ];

    if (selectedDay.productionScript) {
      const ps = selectedDay.productionScript;
      baseLines.push(
        '',
        ps.heading,
        ...ps.beats.map(
          (b) =>
            `[${b.time}] Visual: ${b.visualAndShoot} | Audio/VO: ${b.audioAndVo} | Text: ${b.onScreenText}`
        ),
        '',
        ps.textOptionsHeading,
        ...ps.textOptions.map(
          (opt) => `${opt.label} | Opening: ${opt.opening} | Closing: ${opt.closing}`
        ),
        '',
        ps.voAlternativesHeading,
        ...ps.voAlternatives.map((line, i) => `${i + 1}. ${line}`),
        '',
        ps.proTipsHeading,
        ...ps.proTips.map((tip) => `${tip.title}: ${tip.detail}`)
      );
    } else {
      baseLines.push(
        '',
        'Shot List:',
        ...selectedDay.shotList.map((shot, idx) => `${idx + 1}. ${shot}`)
      );
    }

    baseLines.push(
      '',
      `Caption Angle: ${selectedDay.captionAngle}`,
      `Audio Cue: ${selectedDay.audioCue}`
    );

    const briefText = baseLines.join('\n');

    try {
      await navigator.clipboard.writeText(briefText);
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2000);
    } catch {
      const helper = document.createElement('textarea');
      helper.value = briefText;
      helper.setAttribute('readonly', 'true');
      helper.className = 'fixed opacity-0 pointer-events-none';
      document.body.appendChild(helper);
      helper.select();
      document.execCommand('copy');
      document.body.removeChild(helper);
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2000);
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
              Month 01 Production Schedule · Jan 01, 2027 to Jan 31, 2027
            </p>
            <h1
              id="heading-jan-2027-calendar"
              className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#093B32] leading-[1.08]"
            >
              January 2027 Interactive Content Calendar
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#33433D]">
              Click any date from January 1 to January 31, 2027 to open the full reel description,
              3 second visual hook, shot breakdown, caption CTA, and branch target. Built around
              all {counts.reels} Monthly Reels and {counts.statics} Static Posts plus daily Stories.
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

        {/* Clean Unboxed Monthly Summary Strip */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-xl border border-[#093B32]/16 bg-[#FAF8F4] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A522C]">
              Feed Reels
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#093B32] tabular-nums">
              {counts.reels}
            </p>
            <p className="mt-0.5 text-xs text-[#4A5A54]">Across 6 commercial pillars</p>
          </div>
          <div className="rounded-xl border border-[#093B32]/16 bg-[#FAF8F4] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A522C]">
              Static Posts
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#093B32] tabular-nums">
              {counts.statics}
            </p>
            <p className="mt-0.5 text-xs text-[#4A5A54]">Saveable menu &amp; facility guides</p>
          </div>
          <div className="rounded-xl border border-[#093B32]/16 bg-[#FAF8F4] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A522C]">
              Story Reels
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#093B32] tabular-nums">
              {counts.stories}
            </p>
            <p className="mt-0.5 text-xs text-[#4A5A54]">Daily polls, shoots &amp; Maps pushes</p>
          </div>
          <div className="rounded-xl border border-[#093B32]/16 bg-[#093B32] p-4 text-[#FAF8F4]" data-cursor-theme="dark">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFCA28]">
              Active Window
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#FAF8F4] tabular-nums">
              31 Days
            </p>
            <p className="mt-0.5 text-xs text-[#FAF8F4]/78">Jan 01 to Jan 31, 2027</p>
          </div>
        </div>

        {/* Interactive Filter Toolbar */}
        <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border border-[#093B32]/16 bg-[#FAF8F4] p-3 sm:p-4">
          <div
            role="group"
            aria-label="Filter calendar by content format"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FORMAT_FILTER_OPTIONS.map((option) => {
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
            className="flex flex-wrap items-center gap-1.5 border-t md:border-t-0 md:border-l border-[#093B32]/12 pt-2.5 md:pt-0 md:pl-3"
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
          <div className="grid grid-cols-7 gap-2.5 pb-3 border-b border-[#093B32]/12">
            {MONDAY_FIRST_WEEKDAYS.map((weekday) => (
              <div
                key={weekday}
                className="px-2 text-xs font-bold uppercase tracking-[0.14em] text-[#7A522C]"
              >
                {weekday}
              </div>
            ))}
          </div>

          <div className="mt-3 space-y-2.5">
            {matrixRows.map((row, rowIndex) => (
              <div key={`week-${rowIndex}`} className="grid grid-cols-7 gap-2.5">
                {row.map((cell) => {
                  if (!cell.day) {
                    return (
                      <div
                        key={cell.key}
                        aria-hidden="true"
                        className="min-h-[144px] rounded-xl border border-[#093B32]/8 bg-[#F2EFE9]/55"
                      />
                    );
                  }

                  const day = cell.day;
                  const matches = matchesCalendarFilters(day, formatFilter, branchFilter);
                  const isSelected = selectedDay?.isoDate === day.isoDate;

                  const cardSurfaceClass =
                    day.format === 'reel'
                      ? 'border-[#093B32]/30 bg-[#EDF3F0]/75 hover:bg-[#E2ECE7] hover:border-[#093B32]'
                      : day.format === 'static'
                        ? 'border-[#7A522C]/28 bg-[#FBF6EE] hover:bg-[#F7EFE2] hover:border-[#7A522C]'
                        : 'border-[#093B32]/14 bg-[#F7F5F0] hover:bg-[#EFECE4] hover:border-[#093B32]/40';

                  const codeColorClass =
                    day.format === 'reel'
                      ? 'text-[#093B32]'
                      : day.format === 'static'
                        ? 'text-[#7A522C]'
                        : 'text-[#4F5F59]';

                  return (
                    <button
                      key={day.isoDate}
                      type="button"
                      data-testid={`calendar-day-${day.dayNumber}`}
                      onClick={() => setSelectedDay(day)}
                      aria-label={`${day.displayDate} · ${day.formatLabel} · ${day.title}`}
                      className={`group flex min-h-[144px] flex-col justify-between rounded-xl border p-3 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#093B32] ${cardSurfaceClass} ${
                        isSelected ? 'ring-2 ring-[#093B32] ring-offset-1' : ''
                      } ${matches ? 'opacity-100' : 'opacity-30 hover:opacity-85'}`}
                    >
                      <div className="flex items-baseline justify-between gap-1.5">
                        <span className="font-mono text-base font-bold text-[#093B32] tabular-nums">
                          {String(day.dayNumber).padStart(2, '0')}
                        </span>
                        <span
                          className={`font-mono text-[10px] font-bold tracking-[0.06em] ${codeColorClass}`}
                        >
                          {day.formatCode}
                        </span>
                      </div>

                      <p className="mt-2 text-xs font-semibold leading-snug text-[#14201C] line-clamp-3 group-hover:text-[#093B32]">
                        {day.title}
                      </p>

                      <div className="mt-2 pt-2 border-t border-[#093B32]/10 flex items-center justify-between gap-1 text-[10px] text-[#4A5A54]">
                        <span className="truncate">{day.pillar}</span>
                        {day.format === 'reel' ? (
                          <Film className="w-3 h-3 text-[#093B32] shrink-0" />
                        ) : day.format === 'static' ? (
                          <ImageIcon className="w-3 h-3 text-[#7A522C] shrink-0" />
                        ) : (
                          <Sparkles className="w-3 h-3 text-[#4F5F59] shrink-0" />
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
              day.format === 'reel'
                ? 'border-[#093B32]/28 bg-[#FAF8F4]'
                : day.format === 'static'
                  ? 'border-[#7A522C]/28 bg-[#FBF6EE]'
                  : 'border-[#093B32]/14 bg-[#FAF8F4]';

            return (
              <button
                key={day.isoDate}
                type="button"
                data-testid={`calendar-mobile-day-${day.dayNumber}`}
                onClick={() => setSelectedDay(day)}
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
                  <span className="truncate">{day.pillar}</span>
                  <span className="font-semibold text-[#093B32] shrink-0">
                    Open Brief
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Reel & Content Description Modal */}
      {selectedDay && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="calendar-day-modal-title"
          data-testid="calendar-day-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5 overflow-y-auto print:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedDay(null);
          }}
        >
          <div
            className={`relative my-auto w-full ${
              selectedDay.productionScript ? 'max-w-4xl' : 'max-w-2xl'
            } max-h-[92dvh] flex flex-col rounded-2xl border border-[#093B32]/22 bg-[#FAF8F4] shadow-2xl overflow-hidden`}
          >
            {/* Dark Modal Header */}
            <div
              data-cursor-theme="dark"
              className="flex items-start justify-between gap-4 bg-[#093B32] px-5 py-4 sm:px-6 sm:py-5 text-[#FAF8F4] shrink-0"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFCA28] flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {selectedDay.weekdayName}, {selectedDay.displayDate}
                    </span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedDay.formatLabel}</span>
                </p>
                <h2
                  id="calendar-day-modal-title"
                  className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-[#FAF8F4] leading-snug"
                >
                  {selectedDay.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDay(null)}
                aria-label="Close reel description"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-white/12 text-[#FAF8F4] hover:bg-white/22 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto px-5 py-5 sm:px-6 sm:py-6 space-y-5">
              {/* Unboxed Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4 border-b border-[#093B32]/14 text-xs">
                <div className="flex items-start gap-2 text-[#24322D]">
                  <Film className="w-4 h-4 text-[#7A522C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold uppercase tracking-[0.12em] text-[#7A522C] text-[10px]">
                      Commercial Pillar
                    </p>
                    <p className="mt-0.5 font-semibold text-[#093B32]">{selectedDay.pillar}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-[#24322D]">
                  <MapPin className="w-4 h-4 text-[#7A522C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold uppercase tracking-[0.12em] text-[#7A522C] text-[10px]">
                      Branch Focus
                    </p>
                    <p className="mt-0.5 font-semibold text-[#093B32]">
                      {selectedDay.branchFocus}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-[#24322D]">
                  <Users className="w-4 h-4 text-[#7A522C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold uppercase tracking-[0.12em] text-[#7A522C] text-[10px]">
                      Target Audience
                    </p>
                    <p className="mt-0.5 font-semibold text-[#093B32]">
                      {selectedDay.audienceSegment}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-[#24322D]">
                  <Clock className="w-4 h-4 text-[#7A522C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold uppercase tracking-[0.12em] text-[#7A522C] text-[10px]">
                      Publish Window
                    </p>
                    <p className="mt-0.5 font-semibold text-[#093B32] tabular-nums">
                      {selectedDay.postTime} PKT
                    </p>
                  </div>
                </div>
              </div>

              {/* Opening 3 Second Hook */}
              <div className="rounded-xl border border-[#7A522C]/24 bg-[#FBF6EE] p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A522C]">
                  Opening 3 Second Hook
                </p>
                <p className="mt-1.5 font-display text-base sm:text-lg font-bold text-[#093B32] leading-snug">
                  &ldquo;{selectedDay.hook}&rdquo;
                </p>
              </div>

              {/* Full Reel Description */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#093B32]">
                  Reel Description &amp; Creative Direction
                </p>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#24322D]">
                  {selectedDay.reelDescription}
                </p>
              </div>

              {/* Full Production Script (if provided) OR Standard Shot by Shot Breakdown */}
              {selectedDay.productionScript ? (
                <div className="space-y-6" data-testid="production-script-section">
                  {/* Timed Beat Table (Desktop) + Stacked Cards (Mobile) */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#093B32]">
                      {selectedDay.productionScript.heading}
                    </p>

                    {/* Desktop 4 Column Table */}
                    <div className="hidden md:block mt-3 overflow-hidden rounded-xl border border-[#093B32]/16 bg-white">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="bg-[#093B32] text-[#FAF8F4]">
                            <th className="py-2.5 px-3 font-semibold uppercase tracking-[0.1em] w-[13%]">
                              Time
                            </th>
                            <th className="py-2.5 px-3 font-semibold uppercase tracking-[0.1em] w-[36%]">
                              Visual &amp; Shoot
                            </th>
                            <th className="py-2.5 px-3 font-semibold uppercase tracking-[0.1em] w-[28%]">
                              Audio / SFX &amp; VO
                            </th>
                            <th className="py-2.5 px-3 font-semibold uppercase tracking-[0.1em] w-[23%]">
                              On Screen Text
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#093B32]/12">
                          {selectedDay.productionScript.beats.map((beat, idx) => (
                            <tr
                              key={beat.time}
                              className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F7F5F0]'}
                            >
                              <td className="py-3 px-3 align-top font-mono font-bold text-[#7A522C] tabular-nums whitespace-nowrap">
                                {beat.time}
                              </td>
                              <td className="py-3 px-3 align-top leading-relaxed text-[#1E2C27]">
                                {beat.visualAndShoot}
                              </td>
                              <td className="py-3 px-3 align-top leading-relaxed text-[#33433D]">
                                {beat.audioAndVo}
                              </td>
                              <td className="py-3 px-3 align-top font-semibold leading-snug text-[#093B32]">
                                {beat.onScreenText}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Stacked Beat Cards */}
                    <div className="md:hidden mt-3 space-y-2.5">
                      {selectedDay.productionScript.beats.map((beat) => (
                        <div
                          key={beat.time}
                          className="rounded-xl border border-[#093B32]/16 bg-white p-3.5 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#093B32]/10">
                            <span className="font-mono font-bold text-[#7A522C] tabular-nums">
                              {beat.time}
                            </span>
                            <span className="font-semibold text-[#093B32] text-right">
                              {beat.onScreenText}
                            </span>
                          </div>
                          <p className="leading-relaxed text-[#1E2C27]">
                            <span className="font-semibold text-[#093B32]">Visual: </span>
                            {beat.visualAndShoot}
                          </p>
                          <p className="leading-relaxed text-[#33433D]">
                            <span className="font-semibold text-[#7A522C]">Audio / VO: </span>
                            {beat.audioAndVo}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Black Screen & 2027 On Screen Text Options */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#093B32]">
                      {selectedDay.productionScript.textOptionsHeading}
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 md:grid-cols-3 gap-3">
                      {selectedDay.productionScript.textOptions.map((opt) => (
                        <div
                          key={opt.label}
                          className="rounded-xl border border-[#093B32]/16 bg-[#F2EFE9] p-3.5 space-y-2 text-xs"
                        >
                          <p className="font-bold text-[#7A522C]">{opt.label}</p>
                          <p className="leading-relaxed text-[#24322D]">
                            <span className="font-semibold text-[#093B32]">Opening: </span>
                            {opt.opening}
                          </p>
                          <p className="leading-relaxed text-[#24322D]">
                            <span className="font-semibold text-[#093B32]">Closing: </span>
                            {opt.closing}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Blackout Transition VO Line Alternatives */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#093B32]">
                      {selectedDay.productionScript.voAlternativesHeading}
                    </p>
                    <ul className="mt-2.5 space-y-2">
                      {selectedDay.productionScript.voAlternatives.map((line, idx) => (
                        <li
                          key={line}
                          className="flex items-start gap-2.5 rounded-lg border border-[#093B32]/12 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#1E2C27]"
                        >
                          <span className="font-mono text-xs font-bold text-[#7A522C] tabular-nums mt-0.5">
                            0{idx + 1}
                          </span>
                          <span className="leading-relaxed">{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Grid Match Cut & Audio Pro Tips */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#093B32]">
                      {selectedDay.productionScript.proTipsHeading}
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedDay.productionScript.proTips.map((tip, idx) => (
                        <div
                          key={tip.title}
                          className="rounded-xl border border-[#7A522C]/22 bg-[#FBF6EE] p-3.5 text-xs"
                        >
                          <p className="font-bold text-[#093B32]">
                            0{idx + 1}. {tip.title}
                          </p>
                          <p className="mt-1.5 leading-relaxed text-[#33433D]">{tip.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#093B32]">
                    Shot by Shot Breakdown
                  </p>
                  <ol className="mt-2.5 space-y-2">
                    {selectedDay.shotList.map((shot, idx) => (
                      <li
                        key={shot}
                        className="flex items-start gap-3 rounded-lg border border-[#093B32]/12 bg-[#F2EFE9] px-3.5 py-2.5 text-sm text-[#24322D]"
                      >
                        <span className="font-mono text-xs font-bold text-[#7A522C] tabular-nums mt-0.5">
                          0{idx + 1}
                        </span>
                        <span className="leading-relaxed">{shot}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Caption & Audio Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div className="rounded-xl border border-[#093B32]/14 bg-white p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#093B32]">
                    Caption &amp; Conversion CTA
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#33433D]">
                    {selectedDay.captionAngle}
                  </p>
                </div>

                <div className="rounded-xl border border-[#093B32]/14 bg-white p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A522C] flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Audio &amp; Pacing Cue</span>
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#33433D]">
                    {selectedDay.audioCue}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer Controls */}
            <div className="border-t border-[#093B32]/14 bg-[#F2EFE9] px-5 py-3.5 sm:px-6 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!prevDay}
                  aria-label={prevDay ? `Previous day: ${prevDay.displayDate}` : 'No previous day'}
                  onClick={() => prevDay && setSelectedDay(prevDay)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#093B32]/25 bg-white px-3 py-2 min-h-[40px] text-xs font-semibold text-[#093B32] hover:bg-[#FAF8F4] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{prevDay ? `Jan ${String(prevDay.dayNumber).padStart(2, '0')}` : 'Start'}</span>
                </button>
                <button
                  type="button"
                  disabled={!nextDay}
                  aria-label={nextDay ? `Next day: ${nextDay.displayDate}` : 'No next day'}
                  onClick={() => nextDay && setSelectedDay(nextDay)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#093B32]/25 bg-white px-3 py-2 min-h-[40px] text-xs font-semibold text-[#093B32] hover:bg-[#FAF8F4] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <span>{nextDay ? `Jan ${String(nextDay.dayNumber).padStart(2, '0')}` : 'End'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyBrief}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#093B32] px-4 py-2 min-h-[40px] text-xs font-semibold text-[#FAF8F4] hover:bg-[#0D4D41] transition-colors cursor-pointer"
              >
                {copiedBrief ? <Check className="w-3.5 h-3.5 text-[#FFCA28]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedBrief ? 'Copied Reel Brief' : 'Copy Reel Brief'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
