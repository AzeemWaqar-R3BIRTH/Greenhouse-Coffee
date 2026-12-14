import {
  BarChart3,
  CalendarRange,
  CheckCircle2,
  Compass,
  Flame,
  Globe,
  Megaphone,
  Search,
  Target,
} from 'lucide-react';
import {
  ACCOUNTABILITY_PILLARS,
  LOCAL_BUZZ_PILLARS,
  PERFORMANCE_FUNNEL_STAGES,
  PROPOSAL_CHAPTERS,
  SEARCH_CONVERSION_PILLARS,
  SIX_MONTH_ROADMAP,
} from '../data/greenhouseData';

export function ChaptersFiveToSeven() {
  const ch5 = PROPOSAL_CHAPTERS[4];
  const ch6 = PROPOSAL_CHAPTERS[5];
  const ch7 = PROPOSAL_CHAPTERS[6];

  return (
    <>
      {/* CHAPTER 05: SEARCH, GOOGLE REVIEWS & DIRECT WEBSITE CONVERSION */}
      <section
        id={ch5.id}
        aria-labelledby="heading-chapter-05"
        className="scroll-mt-24 border-b border-[#093B32]/14 bg-[#F2EFE9]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A522C]">
              Chapter {ch5.number} · {ch5.title}
            </p>
            <h2
              id="heading-chapter-05"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#093B32]"
            >
              Capture Customers the Exact Minute They Search for Coffee or Workspace Nearby
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#33433D]">
              Social reels build desire, while Google Maps, local search, AI recommendations, and
              thegreenhouse.pk close guests who are already holding their keys and deciding where to
              drive right now.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
            {SEARCH_CONVERSION_PILLARS.map((pillar, idx) => {
              const Icon = idx === 0 ? Search : idx === 1 ? Compass : Globe;
              return (
                <article
                  key={pillar.id}
                  className="rounded-2xl border border-[#093B32]/16 bg-[#FAF8F4] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#7A522C] tabular-nums">
                        System {pillar.index}
                      </span>
                      <Icon className="w-5 h-5 text-[#093B32]" />
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold text-[#093B32]">
                      {pillar.title}
                    </h3>

                    <div className="mt-4 space-y-3 text-sm leading-relaxed">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#9A3412]">
                          The Current Gap
                        </p>
                        <p className="mt-1 text-[#384641]">{pillar.gap}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#093B32]">
                          Rex Media Execution
                        </p>
                        <p className="mt-1 text-[#263530]">{pillar.execution}</p>
                      </div>
                    </div>

                    <ul className="mt-4 pt-4 border-t border-[#093B32]/10 space-y-2">
                      {pillar.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2 text-xs leading-relaxed text-[#2F3F3A]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#093B32] shrink-0 mt-0.5" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="mt-5 pt-3 border-t border-[#093B32]/12 text-xs font-semibold text-[#093B32]">
                    {pillar.outcome}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* CHAPTER 06: LOCAL BUZZ, PROMOTIONAL CAMPAIGNS & REPEAT LOYALTY */}
      <section
        id={ch6.id}
        aria-labelledby="heading-chapter-06"
        className="scroll-mt-24 border-b border-[#093B32]/14 bg-[#FAF8F4]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A522C]">
              Chapter {ch6.number} · {ch6.title}
            </p>
            <h2
              id="heading-chapter-06"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#093B32]"
            >
              Replace One Day Discount Spikes With Full Margin Neighborhood Loyalty
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#33433D]">
              Instead of training Karachi customers to wait for 50% off dates, Rex Media combines
              structured vertical storytelling, neighborhood Meta radius targeting, and saveable
              value offers that keep both branches busy across morning, afternoon, and late night
              hours.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
            {LOCAL_BUZZ_PILLARS.map((item, idx) => {
              const Icon = idx === 0 ? Flame : idx === 1 ? Target : Megaphone;
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#093B32]/16 bg-[#F2EFE9] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#7A522C] tabular-nums">
                        Engine {item.index}
                      </span>
                      <Icon className="w-5 h-5 text-[#093B32]" />
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold text-[#093B32]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#7A522C]">
                      {item.focus}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#2F3E39]">{item.execution}</p>
                  </div>
                  <p className="mt-5 pt-3 border-t border-[#093B32]/12 text-xs font-semibold text-[#093B32]">
                    Customer Action: {item.customerAction}
                  </p>
                </article>
              );
            })}
          </div>

          {/* 4 Stage Local Performance Funnel (Dark Botanical Green Band) */}
          <div
            data-cursor-theme="dark"
            className="mt-10 rounded-2xl bg-[#093B32] p-6 sm:p-8 text-[#FAF8F4]"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-white/15">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFCA28]">
                  Paid Media Conversion System
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#FAF8F4]">
                  4 Stage Local Radius Campaign Funnel
                </h3>
              </div>
              <p className="text-xs text-[#FAF8F4]/78 max-w-md">
                Every rupee of separate ad spend moves nearby people from first reel impression to
                branch arrival or event inquiry.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PERFORMANCE_FUNNEL_STAGES.map((stage) => (
                <div
                  key={stage.step}
                  className="rounded-xl bg-white/8 border border-white/12 p-4 sm:p-5"
                >
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFCA28]">
                    {stage.step}
                  </p>
                  <h4 className="mt-1 font-display text-lg font-bold text-[#FAF8F4]">
                    {stage.name}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#FAF8F4]/82">{stage.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 07: 6 MONTH EXECUTION ROADMAP & 3 PILLAR COMMERCIAL ACCOUNTABILITY FRAMEWORK */}
      <section
        id={ch7.id}
        aria-labelledby="heading-chapter-07"
        className="scroll-mt-24 border-b border-[#093B32]/14 bg-[#F2EFE9]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A522C]">
              Chapter {ch7.number} · {ch7.title}
            </p>
            <h2
              id="heading-chapter-07"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#093B32]"
            >
              Clear 6 Month Execution &amp; Commercial Accountability Tied to Real Sales
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#33433D]">
              No vague promises and no black box agency reporting. Here is the exact rollout cadence
              over 6 months paired with the 3 pillars we report on every month.
            </p>
          </div>

          {/* 6 Month Roadmap */}
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
            {SIX_MONTH_ROADMAP.map((phase) => (
              <article
                key={phase.id}
                className="rounded-2xl border border-[#093B32]/16 bg-[#FAF8F4] p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#7A522C]">
                      {phase.window}
                    </span>
                    <CalendarRange className="w-4 h-4 text-[#093B32]" />
                  </div>
                  <h3 className="mt-2 font-display text-xl font-bold text-[#093B32]">
                    {phase.title}
                  </h3>
                  <p className="mt-2 text-xs font-medium text-[#4A5A54]">{phase.objective}</p>

                  <ul className="mt-4 pt-4 border-t border-[#093B32]/10 space-y-2.5">
                    {phase.deliverables.map((del) => (
                      <li
                        key={del}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#2C3C37]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#093B32] shrink-0 mt-0.5" />
                        <span>{del}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="mt-5 pt-3 border-t border-[#093B32]/12 text-xs font-semibold text-[#093B32]">
                  {phase.commercialShift}
                </p>
              </article>
            ))}
          </div>

          {/* Static 3 Pillar Commercial Accountability Framework (ZERO form inputs or calculators) */}
          <div className="mt-12 sm:mt-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#093B32]/15">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#093B32]">
                  Monthly Governance Standard
                </p>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#093B32]">
                  3 Pillar Commercial Accountability Framework
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#4A5A54] max-w-md">
                Every monthly review connects digital visibility directly to branch inquiries,
                redemptions, and cashier reported sales.
              </p>
            </div>

            <div
              data-testid="accountability-pillars"
              className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6"
            >
              {ACCOUNTABILITY_PILLARS.map((pillar) => (
                <article
                  key={pillar.id}
                  className="rounded-2xl border border-[#093B32]/18 bg-[#FAF8F4] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#7A522C]">
                        {pillar.pillarNumber}
                      </span>
                      <BarChart3 className="w-4 h-4 text-[#093B32]" />
                    </div>
                    <h4 className="mt-2 font-display text-xl font-bold text-[#093B32]">
                      {pillar.title}
                    </h4>
                    <p className="mt-1.5 text-sm font-medium text-[#2A3B36]">{pillar.headline}</p>

                    <ul className="mt-4 pt-4 border-t border-[#093B32]/10 space-y-2.5">
                      {pillar.trackedSignals.map((sig) => (
                        <li
                          key={sig}
                          className="flex items-start gap-2 text-xs leading-relaxed text-[#33433D]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#7A522C] shrink-0 mt-0.5" />
                          <span>{sig}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="mt-5 pt-3 border-t border-[#093B32]/12 text-xs font-semibold text-[#093B32]">
                    Management Use: {pillar.decisionUse}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
