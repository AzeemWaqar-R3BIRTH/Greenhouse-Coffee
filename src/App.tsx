import { useCallback, useState } from 'react';
import {
  Calendar,
  Coffee,
  Download,
  ExternalLink,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { BrandPreloader } from './components/BrandPreloader';
import { ChapterEightInvestment } from './components/ChapterEightInvestment';
import { ChaptersFiveToSeven } from './components/ChaptersFiveToSeven';
import { ChaptersOneToThree } from './components/ChaptersOneToThree';
import { LatteArtIntroPortal } from './components/LatteArtIntroPortal';
import { ContentCalendarTab } from './components/ContentCalendarTab';
import { DynamicCursor } from './components/DynamicCursor';
import { EmailInquiryModal } from './components/ProposalModals';
import { ThreeBrewStage } from './components/ThreeBrewStage';
import {
  CLIENT_PROFILE,
  CORE_SERVICES,
  PROPOSAL_CHAPTERS,
  REX_MEDIA_CONTACT,
} from './data/greenhouseData';
import type { ServiceId } from './types/proposal';
import { setCafeAmbienceActive, unlockCafeAudio } from './utils/cafeAudio';
import { buildInquiryBody, buildWhatsAppBookingUrl } from './utils/contactLinks';
import { shouldBypassLatteIntro } from './utils/latteArtTimeline';
import { downloadProposalPdf } from './utils/proposalPdf';

const TOP_NAV_LINKS = [
  { href: '#chapter-01', label: 'Wake Up' },
  { href: '#chapter-03', label: 'Rivals' },
  { href: '#chapter-04', label: 'Architecture' },
  { href: '#chapter-07', label: 'Roadmap' },
  { href: '#chapter-08', label: 'Investment' },
] as const;

function getInitialCupIntroOpen(): boolean {
  if (typeof window === 'undefined') return false;
  const reduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return !shouldBypassLatteIntro(window.location.search, reduced);
}

type WorkspaceTab = 'proposal' | 'calendar';

function getInitialWorkspaceTab(): WorkspaceTab {
  if (typeof window === 'undefined') return 'proposal';
  const params = new URLSearchParams(window.location.search);
  if (params.get('tab') === 'calendar' || window.location.hash === '#calendar-jan-2027') {
    return 'calendar';
  }
  return 'proposal';
}

export function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(() => getInitialWorkspaceTab());
  const [selectedServiceId, setSelectedServiceId] = useState<ServiceId>('reels');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const [pdfDownloaded, setPdfDownloaded] = useState(false);
  const [cupIntroOpen, setCupIntroOpen] = useState<boolean>(() => getInitialCupIntroOpen());
  const [soundEnabled, setSoundEnabled] = useState(false);

  const ch4 = PROPOSAL_CHAPTERS[3];
  const footerWhatsappUrl = buildWhatsAppBookingUrl(
    buildInquiryBody({ branchFocus: 'Both Branches (Maskan & Gulistan e Jauhar)' })
  );

  const handleToggleGlobalSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        unlockCafeAudio();
        setCafeAmbienceActive(true);
      } else {
        setCafeAmbienceActive(false);
      }
      return next;
    });
  }, []);

  const handleEnterFromCup = useCallback(() => {
    setCupIntroOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleReplayCupIntro = useCallback(() => {
    setMobileMenuOpen(false);
    setActiveTab('proposal');
    setCupIntroOpen(true);
  }, []);

  const handleSelectTab = useCallback((nextTab: WorkspaceTab) => {
    setMobileMenuOpen(false);
    setActiveTab(nextTab);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleProposalChapterJump = useCallback(
    (href: string) => {
      setMobileMenuOpen(false);
      if (activeTab !== 'proposal') {
        setActiveTab('proposal');
        if (typeof window !== 'undefined') {
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              const target = document.querySelector(href);
              target?.scrollIntoView({ behavior: 'smooth' });
            });
          });
        }
      }
    },
    [activeTab]
  );

  // Execute PDF creation & download synchronously inside the click gesture so iOS/Android mobile browsers never block the file download
  const handleDownloadPdf = useCallback(() => {
    setPdfGenerating(true);
    try {
      downloadProposalPdf({
        proposalUrl: typeof window !== 'undefined' ? window.location.href : undefined,
      });
      setPdfDownloaded(true);
      window.setTimeout(() => setPdfDownloaded(false), 2000);
    } finally {
      setPdfGenerating(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#F2EFE9] text-[#14201C] antialiased selection:bg-[#093B32] selection:text-[#FAF8F4]">
      <BrandPreloader />
      <LatteArtIntroPortal
        open={cupIntroOpen}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleGlobalSound}
        onEnterProposal={handleEnterFromCup}
      />
      <DynamicCursor />

      {/* Sticky 3 Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#093B32]/14 bg-[#FAF8F4]/95 backdrop-blur-md print:hidden">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          {/* Left Zone: Transparent Rex Media Logo + Client Identifier */}
          <a
            href="#chapter-01"
            onClick={() => handleProposalChapterJump('#chapter-01')}
            className="flex items-center gap-3 min-w-0 min-h-[44px] shrink-0 focus:outline-none"
            aria-label="Rex Media Growth Proposal for The Greenhouse Coffee"
          >
            <img
              src="./assets/brand/rex-media-logo-dark.png"
              alt="Rex Media"
              className="h-7 sm:h-8 w-auto object-contain shrink-0"
            />
            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-5 w-px bg-[#093B32]/20 shrink-0"
            />
            <span className="hidden sm:inline-block font-display text-sm font-bold text-[#093B32] whitespace-nowrap">
              {CLIENT_PROFILE.brandName}
            </span>
          </a>

          {/* Center Zone: Clean Single Line Desktop Navigation */}
          <nav
            aria-label="Proposal Chapters"
            className="hidden lg:flex items-center gap-1"
          >
            {TOP_NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => handleProposalChapterJump(link.href)}
                className="rounded-md px-3 py-2 min-h-[40px] inline-flex items-center text-xs font-semibold uppercase tracking-[0.12em] text-[#283B35] hover:bg-[#093B32]/8 hover:text-[#093B32] transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Zone: Primary CTA + Mobile Menu Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={pdfGenerating}
              aria-label="Download Full Proposal PDF"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#093B32]/25 bg-white px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#093B32] hover:bg-[#F2EFE9] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#7A522C]" />
              <span>{pdfGenerating ? 'Preparing...' : pdfDownloaded ? 'PDF Saved' : 'PDF'}</span>
            </button>

            <button
              type="button"
              onClick={() => setEmailModalOpen(true)}
              className="inline-flex items-center justify-center rounded-lg bg-[#093B32] px-3.5 sm:px-4 py-2 min-h-[42px] text-xs font-semibold text-[#FAF8F4] hover:bg-[#0E4E42] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Order Your Growth</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close chapter menu' : 'Open chapter menu'}
              className="lg:hidden inline-flex h-[42px] w-[42px] items-center justify-center rounded-lg border border-[#093B32]/25 bg-white text-[#093B32] hover:bg-[#F2EFE9] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Chapter Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Proposal Chapters"
            className="lg:hidden border-t border-[#093B32]/14 bg-[#FAF8F4] px-4 py-4 space-y-2"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {PROPOSAL_CHAPTERS.map((ch) => (
                <a
                  key={ch.id}
                  href={`#${ch.id}`}
                  onClick={() => handleProposalChapterJump(`#${ch.id}`)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 min-h-[44px] text-sm font-semibold text-[#093B32] hover:bg-[#093B32]/8 transition-colors"
                >
                  <span className="font-mono text-xs text-[#7A522C]">{ch.number}</span>
                  <span className="truncate">{ch.title}</span>
                </a>
              ))}
            </div>
            <div className="pt-3 border-t border-[#093B32]/12 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleSelectTab(activeTab === 'calendar' ? 'proposal' : 'calendar')}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#093B32] px-3 py-2.5 min-h-[44px] text-xs font-semibold text-[#FAF8F4] cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-[#FFCA28]" />
                <span>
                  {activeTab === 'calendar'
                    ? 'Switch to Growth Proposal'
                    : 'Open Content Calendar'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleDownloadPdf();
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#093B32]/25 bg-white px-3 py-2.5 min-h-[44px] text-xs font-semibold text-[#093B32] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#7A522C]" />
                <span>Download Full Proposal PDF</span>
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Dedicated Workspace Tab Switcher (Proposal vs Jan 2027 Content Calendar) */}
      <div className="border-b border-[#093B32]/14 bg-[#FAF8F4] print:hidden">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Proposal Sections"
            className="inline-flex w-full sm:w-auto items-center gap-1 rounded-xl border border-[#093B32]/16 bg-[#F2EFE9] p-1"
          >
            <button
              id="tab-proposal"
              role="tab"
              type="button"
              aria-selected={activeTab === 'proposal'}
              aria-controls="panel-proposal"
              onClick={() => handleSelectTab('proposal')}
              className={`flex-1 sm:flex-initial rounded-lg px-4 py-2 min-h-[40px] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'proposal'
                  ? 'bg-[#093B32] text-[#FAF8F4] shadow-xs'
                  : 'text-[#283B35] hover:text-[#093B32]'
              }`}
            >
              Growth Proposal
            </button>
            <button
              id="tab-calendar"
              role="tab"
              type="button"
              aria-selected={activeTab === 'calendar'}
              aria-controls="panel-calendar"
              onClick={() => handleSelectTab('calendar')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 min-h-[40px] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'calendar'
                  ? 'bg-[#093B32] text-[#FAF8F4] shadow-xs'
                  : 'text-[#283B35] hover:text-[#093B32]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">Content Calendar</span>
              <span className="hidden sm:inline">Content Calendar (Dec 2026 to Mar 2027)</span>
            </button>
          </div>

          <p className="hidden md:block text-xs text-[#4A5A54] whitespace-nowrap">
            {activeTab === 'proposal'
              ? '8 Chapter Commercial Growth Strategy · Maskan & Jauhar'
              : 'Dec 25, 2026 to Mar 28, 2027 · Click any scheduled date for full brief'}
          </p>
        </div>
      </div>

      {/* Main Content Area: Switched Cleanly Between 8 Chapter Proposal & Jan 2027 Calendar */}
      {activeTab === 'calendar' ? (
        <main id="panel-calendar" role="tabpanel" aria-labelledby="tab-calendar">
          <ContentCalendarTab onBackToProposal={() => handleSelectTab('proposal')} />
        </main>
      ) : (
        <main id="panel-proposal" role="tabpanel" aria-labelledby="tab-proposal">
          {/* Chapters 01, 02, 03 */}
          <ChaptersOneToThree
            onOpenEmailModal={() => setEmailModalOpen(true)}
            onDownloadPdf={handleDownloadPdf}
          />

          {/* CHAPTER 04: CORE GROWTH ARCHITECTURE (INTERACTIVE 3D SERVICE STACK) */}
          <section
            id={ch4.id}
            aria-labelledby="heading-chapter-04"
            className="scroll-mt-24 border-b border-[#093B32]/14 bg-[#FAF8F4]"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
              <div className="max-w-3xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A522C]">
                  Chapter {ch4.number} · {ch4.title}
                </p>
                <h2
                  id="heading-chapter-04"
                  className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#093B32]"
                >
                  Inspect How All 8 Core Services Connect Into One Footfall System
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#33433D]">
                  Orbit the interactive 3D coffee mug architecture or click any orbital station below
                  to inspect the exact leak it fixes, how Rex Media executes it, and how each layer
                  compounds into cafe footfall and revenue.
                </p>
              </div>

              <div className="mt-8">
                <ThreeBrewStage
                  services={CORE_SERVICES}
                  selectedServiceId={selectedServiceId}
                  onSelectService={setSelectedServiceId}
                  soundEnabled={soundEnabled}
                  onSoundEnabledChange={setSoundEnabled}
                />
              </div>
            </div>
          </section>

          {/* Chapters 05, 06, 07 */}
          <ChaptersFiveToSeven />

          {/* Chapter 08: Investment, Single Column Deliverables & Order Your Growth */}
          <ChapterEightInvestment
            onOpenEmailModal={() => setEmailModalOpen(true)}
            onDownloadPdf={handleDownloadPdf}
            pdfGenerating={pdfGenerating}
          />
        </main>
      )}

      {/* Branded Dark Footer with Transparent Rex Media Logo */}
      <footer
        data-cursor-theme="dark"
        className="bg-[#093B32] text-[#FAF8F4] border-t border-white/10 print:hidden"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5">
              <img
                src="./assets/brand/rex-media-logo-light.png"
                alt="Rex Media"
                className="h-10 w-auto object-contain"
              />
              <p className="mt-4 text-sm leading-relaxed text-[#FAF8F4]/80 max-w-md">
                Commercial digital growth partner for {CLIENT_PROFILE.brandName} across{' '}
                {CLIENT_PROFILE.cityRegion}. One senior team accountable for creative output, local
                search trust, paid media efficiency, and real cafe revenue momentum.
              </p>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFCA28]">
                Direct Agency Contact
              </p>
              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => setEmailModalOpen(true)}
                  className="inline-flex items-center gap-2 text-left text-[#FAF8F4]/90 hover:text-[#FFCA28] transition-colors min-h-[40px] cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-[#FFCA28] shrink-0" />
                  <span>{REX_MEDIA_CONTACT.email}</span>
                </button>
                <a
                  href={REX_MEDIA_CONTACT.phoneHref}
                  className="inline-flex items-center gap-2 text-[#FAF8F4]/90 hover:text-[#FFCA28] transition-colors min-h-[40px]"
                >
                  <Phone className="w-4 h-4 text-[#FFCA28] shrink-0" />
                  <span>{REX_MEDIA_CONTACT.phoneDisplay}</span>
                </a>
                <a
                  href={footerWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#FAF8F4]/90 hover:text-[#FFCA28] transition-colors min-h-[40px]"
                >
                  <MessageCircle className="w-4 h-4 text-[#FFCA28] shrink-0" />
                  <span>WhatsApp Booking Desk</span>
                </a>
                <a
                  href={REX_MEDIA_CONTACT.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#FAF8F4]/90 hover:text-[#FFCA28] transition-colors min-h-[40px]"
                >
                  <ExternalLink className="w-4 h-4 text-[#FFCA28] shrink-0" />
                  <span>{REX_MEDIA_CONTACT.websiteLabel}</span>
                </a>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFCA28]">
                Proposal Documents
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={pdfGenerating}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FFCA28] px-4 py-2.5 min-h-[44px] text-xs font-bold text-[#121212] hover:bg-[#FFD54F] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {pdfGenerating
                      ? 'Preparing PDF...'
                      : pdfDownloaded
                        ? 'Full Proposal PDF Saved'
                        : 'Download Full Proposal PDF'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectTab(activeTab === 'calendar' ? 'proposal' : 'calendar')}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/8 px-4 py-2.5 min-h-[44px] text-xs font-semibold text-[#FAF8F4] hover:bg-white/16 transition-colors cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-[#FFCA28]" />
                  <span>
                    {activeTab === 'calendar'
                      ? 'View 8 Chapter Proposal'
                      : 'Content Calendar (Dec to Mar)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleReplayCupIntro}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/8 px-4 py-2.5 min-h-[44px] text-xs font-semibold text-[#FAF8F4] hover:bg-white/16 transition-colors cursor-pointer"
                >
                  <Coffee className="w-4 h-4 text-[#FFCA28]" />
                  <span>Replay Latte Art Intro</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/14 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#FAF8F4]/70">
            <span>
              Prepared exclusively for {CLIENT_PROFILE.brandName} · {CLIENT_PROFILE.proposalDate}
            </span>
            <span>{REX_MEDIA_CONTACT.agencyName} · Commercial Growth Proposals</span>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <EmailInquiryModal open={emailModalOpen} onClose={() => setEmailModalOpen(false)} />
    </div>
  );
}

export default App;
