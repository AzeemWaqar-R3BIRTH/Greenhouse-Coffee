import {
  CheckCircle2,
  Download,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import {
  CLIENT_PROFILE,
  CLIENT_RESPONSIBILITIES,
  CORE_SERVICES,
  OPTIONAL_ADD_ONS,
  ORDER_GROWTH_TICKET_LINES,
  PROPOSAL_CHAPTERS,
  REX_MEDIA_CONTACT,
} from '../data/greenhouseData';
import {
  buildInquiryBody,
  buildWhatsAppBookingUrl,
  formatPkr,
} from '../utils/contactLinks';

interface ChapterEightInvestmentProps {
  onOpenEmailModal: () => void;
  onDownloadPdf: () => void;
  pdfGenerating: boolean;
}

export function ChapterEightInvestment({
  onOpenEmailModal,
  onDownloadPdf,
  pdfGenerating,
}: ChapterEightInvestmentProps) {
  const ch8 = PROPOSAL_CHAPTERS[7];
  const whatsappUrl = buildWhatsAppBookingUrl(
    buildInquiryBody({ branchFocus: 'Both Branches (Maskan & Gulistan e Jauhar)' })
  );

  return (
    <section
      id={ch8.id}
      aria-labelledby="heading-chapter-08"
      className="scroll-mt-24 bg-[#FAF8F4]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        {/* Exact Required Main Heading */}
        <div className="max-w-4xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A522C]">
            Chapter {ch8.number} · {ch8.title}
          </p>
          <h2
            id="heading-chapter-08"
            className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#093B32] leading-[1.08]"
          >
            YOUR COMPLETE GROWTH ENGINE. ONE CLEAR MONTHLY INVESTMENT.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#33433D]">
            Replace fragmented freelancers and slow internal trial and error with one senior digital
            growth partner covering video production, graphic design, social media management, paid
            media, local SEO, AI GEO, website conversion care, and monthly commercial reporting.
          </p>
        </div>

        {/* Confirmed Monthly Retainer Banner */}
        <div
          data-cursor-theme="dark"
          className="mt-8 rounded-2xl bg-[#093B32] p-6 sm:p-8 text-[#FAF8F4] flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div>
            <img
              src="./assets/brand/rex-media-logo-light.png"
              alt="Rex Media"
              className="h-7 w-auto object-contain mb-3"
            />
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C6A0]">
              Confirmed Monthly Retainer Scope
            </p>
            <p className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#FFCA28] tabular-nums">
              {formatPkr(CLIENT_PROFILE.confirmedMonthlyRetainerPkr)}{' '}
              <span className="text-lg sm:text-xl font-normal text-[#FAF8F4]/85">/ month</span>
            </p>
            <p className="mt-2 text-sm text-[#FAF8F4]/85 max-w-2xl">
              Covers all 8 core services across both Maskan (Gulshan e Iqbal) and DSH 24/7
              (Gulistan e Jauhar). Paid advertising spend on Meta or Google is billed directly to
              the ad platforms and remains explicitly separate from this retainer.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenEmailModal}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FFCA28] px-5 py-3 min-h-[46px] text-sm font-bold text-[#121212] hover:bg-[#FFD54F] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Mail className="w-4 h-4" />
              <span>Book via Email Inquiry</span>
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 min-h-[46px] text-sm font-semibold text-[#FAF8F4] hover:bg-white/18 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#FFCA28]" />
              <span>Book via WhatsApp</span>
            </a>
          </div>
        </div>

        {/* SINGLE COLUMN Monthly Deliverables List (Mandatory Single Column on Desktop, Mobile & PDF) */}
        <div className="mt-10 rounded-2xl border border-[#093B32]/18 bg-[#F2EFE9] p-5 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#093B32]/16">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7A522C]">
                Monthly Deliverables Breakdown
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-[#093B32]">
                All 8 Core Monthly Deliverables
              </h3>
            </div>
            <p className="font-mono text-sm font-bold text-[#093B32] tabular-nums">
              Total Monthly Retainer: {formatPkr(CLIENT_PROFILE.confirmedMonthlyRetainerPkr)}
            </p>
          </div>

          <ul
            data-testid="single-column-deliverables"
            className="mt-2 grid grid-cols-1 divide-y divide-[#093B32]/14"
          >
            {CORE_SERVICES.map((svc) => (
              <li
                key={svc.id}
                className="py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="font-mono text-xs font-bold text-[#7A522C] tabular-nums">
                      {svc.indexNumber}
                    </span>
                    <h4 className="font-display text-lg font-bold text-[#093B32]">{svc.name}</h4>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4C5D57]">
                      · {svc.classification}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#2C3B36]">{svc.deliverableSummary}</p>
                  <p className="mt-1 text-xs text-[#4F5F59]">{svc.commercialOutcome}</p>
                </div>

                <div className="sm:text-right shrink-0">
                  <p className="font-mono text-base font-bold text-[#093B32] tabular-nums">
                    {formatPkr(svc.monthlyPricePkr)}
                  </p>
                  <p className="text-[11px] text-[#54645E]">per month</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 pt-4 border-t-2 border-[#093B32]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#093B32]">
              Confirmed Complete Monthly Investment (Paid Advertising Spend Separate)
            </p>
            <p className="font-mono text-xl font-bold text-[#093B32] tabular-nums">
              {formatPkr(CLIENT_PROFILE.confirmedMonthlyRetainerPkr)} / month
            </p>
          </div>
        </div>

        {/* Optional Add Ons & Client Responsibilities */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#093B32]/16 bg-[#F2EFE9] p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7A522C]">
              Out of Retainer Scope
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-[#093B32]">
              Optional Add Ons
            </h3>
            <ul className="mt-4 divide-y divide-[#093B32]/12">
              {OPTIONAL_ADD_ONS.map((addon) => (
                <li key={addon.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <p className="text-sm font-bold text-[#093B32]">{addon.name}</p>
                    <span className="text-xs font-semibold text-[#7A522C] shrink-0">
                      {addon.pricingLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#45554F]">{addon.scope}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#093B32]/16 bg-[#F2EFE9] p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#093B32]">
              Smooth Launch Readiness
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-[#093B32]">
              Client Responsibilities for Month 1 Kickoff
            </h3>
            <ul className="mt-4 space-y-3">
              {CLIENT_RESPONSIBILITIES.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#2D3D37]"
                >
                  <ShieldCheck className="w-4 h-4 text-[#093B32] shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ORDER YOUR GROWTH SUMMARY TICKET (Direct Service Names Only) */}
        <div
          data-testid="order-growth-ticket"
          className="mt-10 rounded-2xl border-2 border-[#093B32] bg-white p-6 sm:p-8"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#093B32]/16">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A522C]">
                Direct Growth Retainer Summary
              </p>
              <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#093B32]">
                Order Your Growth Booking Summary
              </h3>
              <p className="mt-1 text-sm text-[#42524C]">
                Direct service scope included for {CLIENT_PROFILE.brandName} ({CLIENT_PROFILE.cityRegion}).
              </p>
            </div>
            <div className="rounded-xl bg-[#F2EFE9] border border-[#093B32]/15 px-4 py-3 text-left md:text-right shrink-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A522C]">
                Monthly Retainer
              </p>
              <p className="font-mono text-xl font-bold text-[#093B32] tabular-nums">
                {formatPkr(CLIENT_PROFILE.confirmedMonthlyRetainerPkr)} / month
              </p>
              <p className="text-[11px] text-[#4C5C56]">Paid ad spend separate</p>
            </div>
          </div>

          <ul className="mt-4 grid grid-cols-1 divide-y divide-[#093B32]/12">
            {ORDER_GROWTH_TICKET_LINES.map((line) => (
              <li
                key={line.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#093B32] shrink-0 mt-0.5" />
                  <span className="text-sm font-bold text-[#093B32]">{line.serviceName}</span>
                </div>
                <span className="text-xs sm:text-sm text-[#3E4E48] sm:text-right pl-6 sm:pl-0">
                  {line.includedDetail}
                </span>
              </li>
            ))}
          </ul>

          {/* Primary Working Contact & PDF Action Bar */}
          <div className="mt-6 pt-6 border-t border-[#093B32]/16 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={onOpenEmailModal}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#093B32] px-4 py-3 min-h-[48px] text-sm font-semibold text-[#FAF8F4] hover:bg-[#0E4E42] transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4 text-[#FFCA28]" />
                <span>Email {REX_MEDIA_CONTACT.email}</span>
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F5A45] px-4 py-3 min-h-[48px] text-sm font-semibold text-[#FAF8F4] hover:bg-[#266D54] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#FFCA28]" />
                <span>WhatsApp {REX_MEDIA_CONTACT.phoneDisplay}</span>
              </a>

              <a
                href={REX_MEDIA_CONTACT.phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#093B32]/30 bg-[#FAF8F4] px-4 py-3 min-h-[48px] text-sm font-semibold text-[#093B32] hover:bg-[#F2EFE9] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#7A522C]" />
                <span>Call {REX_MEDIA_CONTACT.phoneDisplay}</span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onDownloadPdf}
                disabled={pdfGenerating}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#7A522C] bg-[#7A522C] px-4 py-3 min-h-[48px] text-sm font-semibold text-[#FAF8F4] hover:bg-[#664220] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{pdfGenerating ? 'Preparing Branded PDF...' : 'Download Full Proposal PDF'}</span>
              </button>

              <a
                href={REX_MEDIA_CONTACT.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#093B32]/30 bg-white px-4 py-3 min-h-[48px] text-sm font-semibold text-[#093B32] hover:bg-[#F2EFE9] transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-[#7A522C]" />
                <span>Visit {REX_MEDIA_CONTACT.websiteLabel}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
