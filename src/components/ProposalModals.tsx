import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  X,
} from 'lucide-react';
import { REX_MEDIA_CONTACT } from '../data/greenhouseData';
import {
  buildGmailWebUrl,
  buildInquiryBody,
  buildInquirySubject,
  buildMailtoUrl,
  buildOutlookWebUrl,
  buildWhatsAppBookingUrl,
  buildZohoWebUrl,
} from '../utils/contactLinks';

interface EmailInquiryModalProps {
  open: boolean;
  onClose: () => void;
}

const BRANCH_OPTIONS = [
  'Both Branches (Maskan & Gulistan e Jauhar)',
  'Maskan, Gulshan e Iqbal Branch',
  'DSH 24/7, Gulistan e Jauhar Branch',
] as const;

export function EmailInquiryModal({ open, onClose }: EmailInquiryModalProps) {
  const [branchFocus, setBranchFocus] = useState<string>(BRANCH_OPTIONS[0]);
  const [senderName, setSenderName] = useState('');
  const [replyContact, setReplyContact] = useState('');
  const [notes, setNotes] = useState('');
  const [copiedField, setCopiedField] = useState<'email' | 'message' | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const subject = buildInquirySubject(branchFocus);
  const body = buildInquiryBody({
    senderName: senderName.trim() || undefined,
    replyContact: replyContact.trim() || undefined,
    branchFocus,
    notes: notes.trim() || undefined,
  });

  const gmailUrl = buildGmailWebUrl(subject, body);
  const zohoUrl = buildZohoWebUrl(subject, body);
  const outlookUrl = buildOutlookWebUrl(subject, body);
  const mailtoUrl = buildMailtoUrl(subject, body);
  const whatsappUrl = buildWhatsAppBookingUrl(body);

  const handleCopy = async (kind: 'email' | 'message') => {
    const textToCopy =
      kind === 'email'
        ? REX_MEDIA_CONTACT.email
        : `To: ${REX_MEDIA_CONTACT.email}\nSubject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedField(kind);
      window.setTimeout(() => setCopiedField(null), 2200);
    } catch {
      const helper = document.createElement('textarea');
      helper.value = textToCopy;
      helper.setAttribute('readonly', 'true');
      helper.className = 'fixed opacity-0 pointer-events-none';
      document.body.appendChild(helper);
      helper.select();
      document.execCommand('copy');
      document.body.removeChild(helper);
      setCopiedField(kind);
      window.setTimeout(() => setCopiedField(null), 2200);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-inquiry-modal-title"
      data-testid="email-inquiry-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5 overflow-y-auto print:hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-2xl border border-[#093B32]/20 bg-[#FAF8F4] shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div
          data-cursor-theme="dark"
          className="flex items-start justify-between gap-4 bg-[#093B32] px-5 py-4 sm:px-6 sm:py-5 text-[#FAF8F4] shrink-0"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFCA28]">
              Direct Agency Booking &amp; Audit Inquiry
            </p>
            <h2
              id="email-inquiry-modal-title"
              className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#FAF8F4]"
            >
              Send Growth Retainer Email to Rex Media
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close email inquiry modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-[#FAF8F4] hover:bg-white/20 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Recipient Bar + One Click Copy */}
          <div className="rounded-xl border border-[#093B32]/16 bg-[#F2EFE9] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A522C]">
                Direct Recipient
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-[#093B32] break-all">
                {REX_MEDIA_CONTACT.email}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy('email')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#093B32]/25 bg-white px-3 py-2 min-h-[40px] text-xs font-semibold text-[#093B32] hover:bg-[#FAF8F4] transition-colors cursor-pointer"
              >
                {copiedField === 'email' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#093B32]" />
                    <span>Email Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#7A522C]" />
                    <span>Copy Email Address</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleCopy('message')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#093B32] px-3 py-2 min-h-[40px] text-xs font-semibold text-[#FAF8F4] hover:bg-[#0E4E42] transition-colors cursor-pointer"
              >
                {copiedField === 'message' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#FFCA28]" />
                    <span>Message Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#FFCA28]" />
                    <span>Copy Subject &amp; Body</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Optional Personalization Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-xs font-semibold text-[#093B32]">Your Name (Optional)</span>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Owner or Branch Manager"
                className="mt-1 w-full rounded-lg border border-[#093B32]/25 bg-white px-3 py-2.5 min-h-[42px] text-sm text-[#14201C] placeholder:text-[#6B7A74] focus:border-[#093B32] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#093B32]">
                Preferred Reply Phone or Email (Optional)
              </span>
              <input
                type="text"
                value={replyContact}
                onChange={(e) => setReplyContact(e.target.value)}
                placeholder="+92... or name@thegreenhouse.pk"
                className="mt-1 w-full rounded-lg border border-[#093B32]/25 bg-white px-3 py-2.5 min-h-[42px] text-sm text-[#14201C] placeholder:text-[#6B7A74] focus:border-[#093B32] focus:outline-none"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold text-[#093B32]">Branch Focus</span>
              <select
                value={branchFocus}
                onChange={(e) => setBranchFocus(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#093B32]/25 bg-white px-3 py-2.5 min-h-[42px] text-sm text-[#14201C] focus:border-[#093B32] focus:outline-none"
              >
                {BRANCH_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold text-[#093B32]">
                Audit Questions or Preferred Call Window (Optional)
              </span>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share preferred kickoff call hours, shoot timing, or branch event policy notes..."
                className="mt-1 w-full rounded-lg border border-[#093B32]/25 bg-white px-3 py-2 text-sm text-[#14201C] placeholder:text-[#6B7A74] focus:border-[#093B32] focus:outline-none"
              />
            </label>
          </div>

          {/* Live Pre Filled Message Preview */}
          <div className="rounded-xl border border-[#093B32]/16 bg-white p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A522C]">
              Pre Filled Subject
            </p>
            <p className="mt-1 text-xs sm:text-sm font-semibold text-[#093B32] break-words">
              {subject}
            </p>

            <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A522C]">
              Pre Filled Message Body
            </p>
            <pre className="mt-1 whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#2C3C37] bg-[#FAF8F4] rounded-lg p-2.5 border border-[#093B32]/10 max-h-24 overflow-y-auto">
              {body}
            </pre>
          </div>
        </div>

        {/* Always Visible Pinned Action Bar Across Mobile, Tablet & Desktop */}
        <div className="shrink-0 border-t border-[#093B32]/16 bg-[#F2EFE9] px-4 py-3.5 sm:px-6 sm:py-4 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <a
              href={mailtoUrl}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#093B32] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-[#FAF8F4] hover:bg-[#0E4E42] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#FFCA28]" />
              <span>Open Mail App</span>
            </a>

            <a
              href={gmailUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#093B32] bg-white px-4 py-2.5 min-h-[44px] text-sm font-semibold text-[#093B32] hover:bg-[#FAF8F4] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#7A522C]" />
              <span>Open in Gmail Web</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <a
              href={zohoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#093B32]/25 bg-white px-3 py-2 min-h-[40px] text-xs font-semibold text-[#093B32] hover:bg-[#FAF8F4] transition-colors"
            >
              <span>Zoho Mail</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <a
              href={outlookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#093B32]/25 bg-white px-3 py-2 min-h-[40px] text-xs font-semibold text-[#093B32] hover:bg-[#FAF8F4] transition-colors"
            >
              <span>Outlook Web</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1F5A45] px-3 py-2 min-h-[40px] text-xs font-semibold text-[#FAF8F4] hover:bg-[#266D54] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#FFCA28]" />
              <span>WhatsApp Brief</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
