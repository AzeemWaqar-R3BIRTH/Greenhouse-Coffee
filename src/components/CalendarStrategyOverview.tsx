import {
  BRAND_POSITIONING_LINE,
  CAMPAIGN_KPI_TABLE,
  CORE_CONTENT_OBJECTIVES,
  FIVE_STRATEGIC_PILLARS,
  LOCATION_INTEGRATION_MATRIX,
  MICRO_INFLUENCER_STRATEGY,
  SEASONAL_ALIGNMENT_NOTES,
} from '../data/calendarStrategy';

export function CalendarStrategyOverview() {
  return (
    <div
      id="calendar-strategy-governance"
      data-testid="calendar-strategy-overview"
      className="mt-10 pt-8 border-t border-[#093B32]/16 space-y-8"
    >
      {/* Positioning Banner */}
      <div
        data-cursor-theme="dark"
        className="rounded-2xl border border-[#093B32]/20 bg-[#093B32] p-6 sm:p-8 text-[#FAF8F4]"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FFCA28]">
          Core Brand Communication Anchor
        </p>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold leading-snug text-[#FAF8F4]">
          {BRAND_POSITIONING_LINE}
        </h2>
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-5 border-t border-white/14">
          {CORE_CONTENT_OBJECTIVES.map((obj, idx) => (
            <div key={obj.title} className="space-y-1">
              <p className="font-mono text-[11px] font-bold text-[#FFCA28]">
                0{idx + 1}. {obj.title}
              </p>
              <p className="text-xs leading-relaxed text-[#FAF8F4]/80">{obj.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 5 Strategic Pillars + Micro Influencer Protocol */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-[#093B32]/16 bg-[#FAF8F4] p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A522C]">
            Content Architecture
          </p>
          <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#093B32]">
            Five Strategic Content Pillars
          </h3>
          <div className="mt-4 divide-y divide-[#093B32]/12">
            {FIVE_STRATEGIC_PILLARS.map((item, idx) => (
              <div
                key={item.pillar}
                className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#093B32]">
                    <span className="font-mono text-xs text-[#7A522C] mr-2">0{idx + 1}</span>
                    {item.pillar}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#33433D]">{item.examples}</p>
                </div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#7A522C] shrink-0">
                  {item.primaryGoal}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#093B32]/16 bg-[#FBF6EE] p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A522C]">
            Alternate Day Distribution
          </p>
          <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#093B32]">
            {MICRO_INFLUENCER_STRATEGY.title}
          </h3>
          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#33433D]">
            {MICRO_INFLUENCER_STRATEGY.summary}
          </p>
          <ul className="mt-4 space-y-2">
            {MICRO_INFLUENCER_STRATEGY.bullets.map((bullet, idx) => (
              <li key={bullet} className="flex items-start gap-2.5 text-xs leading-relaxed text-[#24322D]">
                <span className="font-mono font-bold text-[#7A522C] mt-0.5">0{idx + 1}</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Location Integration Matrix + Seasonal Alignment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-2xl border border-[#093B32]/16 bg-[#FAF8F4] p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A522C]">
            Recurring Discovery System
          </p>
          <h3 className="mt-1 font-display text-xl font-bold text-[#093B32]">
            Location Integration Protocol
          </h3>
          <p className="mt-1.5 text-xs text-[#4A5A54]">
            Primary references: Maskan (Gulshan e Iqbal, Karachi) &amp; Darul Sehat Hospital Outlet (Gulistan e Jauhar, Karachi).
          </p>
          <div className="mt-4 overflow-hidden rounded-xl border border-[#093B32]/12 bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#093B32] text-[#FAF8F4]">
                  <th className="py-2.5 px-3 font-semibold uppercase tracking-[0.08em] w-[42%]">
                    Content Type
                  </th>
                  <th className="py-2.5 px-3 font-semibold uppercase tracking-[0.08em]">
                    Location Approach
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#093B32]/10">
                {LOCATION_INTEGRATION_MATRIX.map((row, idx) => (
                  <tr key={row.contentType} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F7F5F0]'}>
                    <td className="py-2.5 px-3 font-semibold text-[#093B32]">{row.contentType}</td>
                    <td className="py-2.5 px-3 text-[#33433D] leading-relaxed">
                      {row.locationApproach}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          {/* Seasonal & Moon Sighting Notes */}
          <div className="rounded-2xl border border-[#093B32]/16 bg-[#FAF8F4] p-5 sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A522C]">
              Calendar Governance
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-[#093B32]">
              Seasonal Alignment &amp; Moon Sighting Notes
            </h3>
            <div className="mt-3 divide-y divide-[#093B32]/10">
              {SEASONAL_ALIGNMENT_NOTES.map((note) => (
                <div key={note.dateItem} className="py-2.5 first:pt-0 last:pb-0 text-xs">
                  <p className="font-mono font-bold text-[#7A522C]">{note.dateItem}</p>
                  <p className="mt-0.5 leading-relaxed text-[#24322D]">{note.recommendation}</p>
                </div>
              ))}
            </div>
          </div>

          {/* KPI Table */}
          <div className="rounded-2xl border border-[#093B32]/16 bg-[#FAF8F4] p-5 sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A522C]">
              Commercial Accountability
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-[#093B32]">
              Campaign KPI Measurement Framework
            </h3>
            <div className="mt-3 divide-y divide-[#093B32]/10 text-xs">
              {CAMPAIGN_KPI_TABLE.map((row) => (
                <div
                  key={row.objective}
                  className="py-2 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1"
                >
                  <span className="font-semibold text-[#093B32]">{row.objective}</span>
                  <span className="text-[#33433D] sm:text-right">{row.kpis}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
