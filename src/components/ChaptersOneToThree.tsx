import {
  AlertTriangle,
  ArrowDownRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Instagram,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Swords,
  TrendingUp,
} from 'lucide-react';
import {
  AUDIT_REVENUE_LEAKS,
  AUDIT_STRENGTHS_TO_PROTECT,
  CLIENT_PROFILE,
  COMPETITOR_MATRIX,
  IMMEDIATE_BUSINESS_GAINS,
  PROPOSAL_CHAPTERS,
  URGENT_DELAY_COSTS,
} from '../data/greenhouseData';
import { formatPkr } from '../utils/contactLinks';

interface ChaptersOneToThreeProps {
  onOpenEmailModal: () => void;
  onDownloadPdf: () => void;
}

export function ChaptersOneToThree({
  onOpenEmailModal,
  onDownloadPdf,
}: ChaptersOneToThreeProps) {
  const ch1 = PROPOSAL_CHAPTERS[0];
  const ch2 = PROPOSAL_CHAPTERS[1];
  const ch3 = PROPOSAL_CHAPTERS[2];

  return (
    <>
      {/* CHAPTER 01: THE URGENT WAKE UP */}
      <section
        id={ch1.id}
        aria-labelledby="heading-chapter-01"
        className="scroll-mt-24 border-b border-[#093B32]/14 bg-[#F2EFE9]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-14 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A522C]">
                Chapter {ch1.number} · {ch1.title}
              </p>

              <h1
                id="heading-chapter-01"
                className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#093B32] leading-[1.08]"
              >
                Every Week You Wait Sends Ready Customers Straight to Competing Cafes.
              </h1>

              <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#24322D]">
                The Greenhouse Coffee already owns spacious road facing seating, laptop charging,
                ample parking, staffed on site security, late hours across Maskan and Gulistan e
                Jauhar, and proven 200K viral reel appeal. Yet without a disciplined commercial
                system, weekday seats sit underfilled, high margin orders leak to louder chains,
                and birthday or shoot inquiries slip away before your team ever sees them.
              </p>

              <div className="mt-7 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <a
                  href="#chapter-08"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#093B32] px-5 py-3 min-h-[46px] text-sm font-semibold text-[#FAF8F4] hover:bg-[#0D4D41] transition-colors"
                >
                  <span>Review Investment &amp; Order Your Growth</span>
                  <ArrowDownRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={onOpenEmailModal}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#093B32]/30 bg-[#FAF8F4] px-5 py-3 min-h-[46px] text-sm font-semibold text-[#093B32] hover:bg-white transition-colors cursor-pointer"
                >
                  <span>Book Kickoff Audit</span>
                </button>

                <button
                  type="button"
                  onClick={onDownloadPdf}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#7A522C]/35 bg-transparent px-4 py-3 min-h-[46px] text-sm font-semibold text-[#7A522C] hover:bg-[#7A522C]/8 transition-colors cursor-pointer"
                >
                  <span>Download Full Proposal PDF</span>
                </button>
              </div>
            </div>

            {/* Verified Client & Branch Context Card (Dark Surface for Dynamic Cursor Gold Transition) */}
            <aside
              data-cursor-theme="dark"
              data-testid="hero-dark-card"
              className="lg:col-span-5 rounded-2xl bg-[#093B32] p-6 sm:p-7 text-[#FAF8F4] border border-[#093B32]"
            >
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/15">
                <img
                  src="./assets/brand/rex-media-logo-light.png"
                  alt="Rex Media"
                  className="h-7 w-auto object-contain"
                />
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFCA28]">
                  Commercial Growth Proposal
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-b border-white/15 pb-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E5C6A0]">
                    Prepared Exclusively For
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-[#FAF8F4]">
                    {CLIENT_PROFILE.brandName}
                  </p>
                  <p className="mt-0.5 text-xs text-[#FAF8F4]/78">{CLIENT_PROFILE.cityRegion}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#E5C6A0]">Retainer</p>
                  <p className="mt-0.5 font-mono text-base font-bold text-[#FFCA28] tabular-nums">
                    {formatPkr(CLIENT_PROFILE.confirmedMonthlyRetainerPkr)}
                  </p>
                  <p className="text-[11px] text-[#FAF8F4]/72">per month</p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                {CLIENT_PROFILE.branches.map((branch) => (
                  <div
                    key={branch.name}
                    className="rounded-xl bg-white/8 border border-white/12 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#FAF8F4] flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#FFCA28] shrink-0" />
                          <span>{branch.name}</span>
                        </p>
                        <p className="mt-1 text-xs text-[#E5C6A0] flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>{branch.hours}</span>
                        </p>
                      </div>
                      <a
                        href={branch.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md bg-white/12 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-[#FAF8F4] hover:bg-white/20 transition-colors shrink-0"
                      >
                        <span>Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#FAF8F4]/80">
                      {branch.highlights}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 text-xs">
                <a
                  href={CLIENT_PROFILE.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#E5C6A0] hover:text-[#FFCA28] transition-colors min-h-[36px]"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>{CLIENT_PROFILE.handle}</span>
                </a>
                <a
                  href={CLIENT_PROFILE.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#FAF8F4]/90 hover:text-[#FFCA28] transition-colors min-h-[36px]"
                >
                  <span>{CLIENT_PROFILE.websiteLabel}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </aside>
          </div>

          {/* Daily Cost of Waiting */}
          <div className="mt-12 sm:mt-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#093B32]/15">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A3412]">
                  The Real Cost of Delaying Another Month
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#093B32]">
                  What Waiting Costs You Every Single Day
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#4A5A54] max-w-md">
                Doing nothing is not free. Every month of passive posting compounds lost footfall
                and cedes neighborhood loyalty to faster competitors.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {URGENT_DELAY_COSTS.map((cost) => (
                <article
                  key={cost.id}
                  className="rounded-xl border border-[#9A3412]/22 bg-[#FAF8F4] p-5 sm:p-6"
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-[#9A3412] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#14201C]">{cost.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#384641]">{cost.detail}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 4 Immediate Business Gains */}
          <div className="mt-12 sm:mt-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#093B32]/15">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#093B32]">
                  Commercial Payoff With Rex Media
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#093B32]">
                  4 Immediate Business Gains Once We Activate
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#4A5A54] max-w-md">
                Built around real cafe economics across Maskan and Gulistan e Jauhar, not vanity
                metrics.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {IMMEDIATE_BUSINESS_GAINS.map((gain) => (
                <article
                  key={gain.id}
                  className="rounded-xl border border-[#093B32]/16 bg-[#FAF8F4] p-5 sm:p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#7A522C] tabular-nums">
                        Gain {gain.index}
                      </span>
                      <TrendingUp className="w-4 h-4 text-[#093B32]" />
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold text-[#093B32]">
                      {gain.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#33433D]">{gain.detail}</p>
                  </div>
                  <p className="mt-4 pt-3 border-t border-[#093B32]/10 text-xs font-semibold text-[#093B32]">
                    {gain.commercialImpact}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 02: BRAND AUDIT & THE REVENUE LEAK */}
      <section
        id={ch2.id}
        aria-labelledby="heading-chapter-02"
        className="scroll-mt-24 border-b border-[#093B32]/14 bg-[#FAF8F4]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A522C]">
              Chapter {ch2.number} · {ch2.title}
            </p>
            <h2
              id="heading-chapter-02"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#093B32]"
            >
              You Already Built a Better Cafe. Now Stop Leaking Its Demand.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#33433D]">
              Our audit of The Greenhouse Coffee separates the real physical assets we must protect
              and amplify from the specific digital leaks silently draining daily walk ins and
              margins.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {/* Existing Strengths to Protect */}
            <div className="rounded-2xl border border-[#093B32]/18 bg-[#F2EFE9] p-6 sm:p-7">
              <div className="flex items-center gap-2.5 pb-4 border-b border-[#093B32]/15">
                <ShieldCheck className="w-5 h-5 text-[#093B32] shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#093B32]">
                    Assets Already Paid For
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#093B32]">
                    Existing Strengths to Protect &amp; Amplify
                  </h3>
                </div>
              </div>

              <div className="mt-5 space-y-5">
                {AUDIT_STRENGTHS_TO_PROTECT.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#FAF8F4] border border-[#093B32]/12 p-4 sm:p-5"
                  >
                    <h4 className="font-display text-base font-bold text-[#093B32] flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#093B32] shrink-0 mt-1" />
                      <span>{item.title}</span>
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#33433D]">{item.detail}</p>
                    <p className="mt-3 text-xs font-semibold text-[#7A522C]">{item.urgencyNote}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Strategic Leaks Rex Media Fixes */}
            <div className="rounded-2xl border border-[#9A3412]/24 bg-[#FBF6F1] p-6 sm:p-7">
              <div className="flex items-center gap-2.5 pb-4 border-b border-[#9A3412]/18">
                <ShieldAlert className="w-5 h-5 text-[#9A3412] shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#9A3412]">
                    Where Revenue Escapes Today
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#1A1614]">
                    Specific Strategic Leaks Rex Media Fixes
                  </h3>
                </div>
              </div>

              <div className="mt-5 space-y-5">
                {AUDIT_REVENUE_LEAKS.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-white border border-[#9A3412]/16 p-4 sm:p-5"
                  >
                    <h4 className="font-display text-base font-bold text-[#1A1614] flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-[#9A3412] shrink-0 mt-1" />
                      <span>{item.title}</span>
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#3A3431]">{item.detail}</p>
                    <p className="mt-3 text-xs font-semibold text-[#093B32]">{item.urgencyNote}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 03: THE COMPETITIVE LANDSCAPE */}
      <section
        id={ch3.id}
        aria-labelledby="heading-chapter-03"
        className="scroll-mt-24 border-b border-[#093B32]/14 bg-[#F2EFE9]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A522C]">
              Chapter {ch3.number} · {ch3.title}
            </p>
            <h2
              id="heading-chapter-03"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#093B32]"
            >
              Direct Karachi Rivals Taking Your Neighborhood Orders Today
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#33433D]">
              Five direct coffee competitors compete for your exact students, remote workers,
              families, and specialty coffee drinkers. Below is the exact commercial threat each
              rival poses and how Rex Media counters them for The Greenhouse Coffee.
            </p>
          </div>

          <div
            data-testid="competitor-matrix"
            className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6"
          >
            {COMPETITOR_MATRIX.map((rival, idx) => (
              <article
                key={rival.id}
                className={`rounded-2xl border border-[#093B32]/16 bg-[#FAF8F4] p-5 sm:p-6 flex flex-col justify-between ${
                  idx === COMPETITOR_MATRIX.length - 1 ? 'md:col-span-2' : ''
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#093B32]/12">
                    <div>
                      <p className="text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-[#7A522C]">
                        Direct Rival 0{idx + 1} · {rival.positioning}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-bold text-[#093B32]">
                        {rival.name}
                      </h3>
                    </div>
                    <Swords className="w-5 h-5 text-[#7A522C] shrink-0" />
                  </div>
                  <p className="mt-2 text-xs text-[#4F5F59]">{rival.zone}</p>

                  <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div className="rounded-xl bg-[#FBF4EE] border border-[#9A3412]/18 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9A3412]">
                        Why They Steal Orders / Clients
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#2C2826]">
                        {rival.whyTheyStealOrders}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#EDF3F0] border border-[#093B32]/18 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#093B32]">
                        The Greenhouse Coffee Counter
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#182B25]">
                        {rival.clientCounter}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
