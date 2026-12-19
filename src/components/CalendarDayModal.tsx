import { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Film,
  Info,
  MapPin,
  Megaphone,
  Target,
  Volume2,
  X,
} from 'lucide-react';
import type { CalendarDayEntry } from '../types/calendar';

interface CalendarDayModalProps {
  selectedDay: CalendarDayEntry;
  prevDay: CalendarDayEntry | null;
  nextDay: CalendarDayEntry | null;
  onSelectDay: (day: CalendarDayEntry) => void;
  onClose: () => void;
}

export function CalendarDayModal({
  selectedDay,
  prevDay,
  nextDay,
  onSelectDay,
  onClose,
}: CalendarDayModalProps) {
  const [copiedBrief, setCopiedBrief] = useState(false);

  useEffect(() => {
    setCopiedBrief(false);
  }, [selectedDay.isoDate]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft' && prevDay) {
        onSelectDay(prevDay);
      } else if (event.key === 'ArrowRight' && nextDay) {
        onSelectDay(nextDay);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onSelectDay, prevDay, nextDay]);

  const handleCopyBrief = async () => {
    const baseLines = [
      `${selectedDay.displayDate} (${selectedDay.weekdayName}) · ${selectedDay.formatLabel}`,
      `Title: ${selectedDay.title}`,
      `Strategic Pillar: ${selectedDay.pillar}`,
      `Category: ${selectedDay.categoryTag}`,
      `Branch Focus: ${selectedDay.branchFocus}`,
      `Audience: ${selectedDay.audienceSegment}`,
      `Publish Window: ${selectedDay.postTime} PKT`,
      '',
      `Opening Hook: ${selectedDay.hook}`,
      `Creative Concept: ${selectedDay.reelDescription}`,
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
        'Execution Plan:',
        ...selectedDay.shotList.map((shot, idx) => `${idx + 1}. ${shot}`)
      );
    }

    baseLines.push(
      '',
      'Marketing Benefits:',
      ...selectedDay.marketingBenefits.map((benefit, idx) => `${idx + 1}. ${benefit}`),
      '',
      `CTA: ${selectedDay.captionAngle}`,
      `Location Integration: ${selectedDay.locationIntegration}`,
      `Audio & Pacing Cue: ${selectedDay.audioCue}`
    );

    if (selectedDay.strategicNote) {
      baseLines.push('', `Strategic Note: ${selectedDay.strategicNote}`);
    }
    if (selectedDay.paidRecommendation) {
      baseLines.push('', `Paid Campaign Recommendation: ${selectedDay.paidRecommendation}`);
    }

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
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="calendar-day-modal-title"
      data-testid="calendar-day-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5 overflow-y-auto print:hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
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
            onClick={onClose}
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
                  Strategic Pillar
                </p>
                <p className="mt-0.5 font-semibold text-[#093B32]">{selectedDay.pillar}</p>
              </div>
            </div>
            <div className="flex items-start gap-2 text-[#24322D]">
              <Target className="w-4 h-4 text-[#7A522C] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold uppercase tracking-[0.12em] text-[#7A522C] text-[10px]">
                  Category &amp; Objective
                </p>
                <p className="mt-0.5 font-semibold text-[#093B32]">{selectedDay.categoryTag}</p>
              </div>
            </div>
            <div className="flex items-start gap-2 text-[#24322D]">
              <MapPin className="w-4 h-4 text-[#7A522C] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold uppercase tracking-[0.12em] text-[#7A522C] text-[10px]">
                  Branch Focus
                </p>
                <p className="mt-0.5 font-semibold text-[#093B32]">{selectedDay.branchFocus}</p>
              </div>
            </div>
            <div className="flex items-start gap-2 text-[#24322D]">
              <Clock className="w-4 h-4 text-[#7A522C] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold uppercase tracking-[0.12em] text-[#7A522C] text-[10px]">
                  Publish Window
                </p>
                <p className="mt-0.5 font-semibold text-[#093B32] tabular-nums">
                  {selectedDay.postTime} PKT · {selectedDay.audienceSegment}
                </p>
              </div>
            </div>
          </div>

          {/* Opening Hook */}
          <div className="rounded-xl border border-[#7A522C]/24 bg-[#FBF6EE] p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A522C]">
              Opening Hook
            </p>
            <p className="mt-1.5 font-display text-base sm:text-lg font-bold text-[#093B32] leading-snug">
              &ldquo;{selectedDay.hook}&rdquo;
            </p>
          </div>

          {/* Creative Concept */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#093B32]">
              Creative Concept &amp; Direction
            </p>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#24322D]">
              {selectedDay.reelDescription}
            </p>
          </div>

          {/* Full Production Script (Jan 1) OR Step by Step Execution */}
          {selectedDay.productionScript ? (
            <div className="space-y-6" data-testid="production-script-section">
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
                Execution Plan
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

          {/* Marketing Benefits */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#093B32]">
              Marketing Benefits
            </p>
            <ul className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {selectedDay.marketingBenefits.map((benefit) => (
                <li
                  key={benefit}
                  className="rounded-lg border border-[#093B32]/12 bg-white px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed text-[#24322D]"
                >
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          {/* CTA & Location Integration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-[#093B32]/14 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#093B32]">
                Call to Action (CTA)
              </p>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#33433D]">
                {selectedDay.captionAngle}
              </p>
            </div>

            <div className="rounded-xl border border-[#093B32]/14 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A522C] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>Location Integration</span>
              </p>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#33433D]">
                {selectedDay.locationIntegration}
              </p>
            </div>
          </div>

          {/* Audio Cue */}
          <div className="rounded-xl border border-[#093B32]/14 bg-[#F2EFE9] p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A522C] flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5" />
              <span>Audio &amp; Pacing Cue</span>
            </p>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#33433D]">
              {selectedDay.audioCue}
            </p>
          </div>

          {/* Strategic & Paid Media Notes (when present) */}
          {(selectedDay.strategicNote || selectedDay.paidRecommendation) && (
            <div className="space-y-3">
              {selectedDay.strategicNote && (
                <div
                  data-testid="modal-strategic-note"
                  className="rounded-xl border border-[#7A522C]/28 bg-[#FBF6EE] p-4"
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A522C] flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5" />
                    <span>Strategic Execution Note</span>
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#24322D]">
                    {selectedDay.strategicNote}
                  </p>
                </div>
              )}
              {selectedDay.paidRecommendation && (
                <div
                  data-testid="modal-paid-note"
                  className="rounded-xl border border-[#093B32]/26 bg-[#EDF3F0] p-4"
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#093B32] flex items-center gap-1.5">
                    <Megaphone className="w-3.5 h-3.5" />
                    <span>Paid Campaign Recommendation</span>
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#1E2C27]">
                    {selectedDay.paidRecommendation}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="border-t border-[#093B32]/14 bg-[#F2EFE9] px-5 py-3.5 sm:px-6 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!prevDay}
              aria-label={prevDay ? `Previous day: ${prevDay.displayDate}` : 'No previous day'}
              onClick={() => prevDay && onSelectDay(prevDay)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#093B32]/25 bg-white px-3 py-2 min-h-[40px] text-xs font-semibold text-[#093B32] hover:bg-[#FAF8F4] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{prevDay ? prevDay.shortDateLabel : 'Start'}</span>
            </button>
            <button
              type="button"
              disabled={!nextDay}
              aria-label={nextDay ? `Next day: ${nextDay.displayDate}` : 'No next day'}
              onClick={() => nextDay && onSelectDay(nextDay)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#093B32]/25 bg-white px-3 py-2 min-h-[40px] text-xs font-semibold text-[#093B32] hover:bg-[#FAF8F4] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <span>{nextDay ? nextDay.shortDateLabel : 'End'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyBrief}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#093B32] px-4 py-2 min-h-[40px] text-xs font-semibold text-[#FAF8F4] hover:bg-[#0D4D41] transition-colors cursor-pointer"
          >
            {copiedBrief ? (
              <Check className="w-3.5 h-3.5 text-[#FFCA28]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedBrief ? 'Copied Full Brief' : 'Copy Full Brief'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
