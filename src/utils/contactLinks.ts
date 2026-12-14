import { CLIENT_PROFILE, ORDER_GROWTH_TICKET_LINES, REX_MEDIA_CONTACT } from '../data/greenhouseData';

export function formatPkr(amount: number): string {
  const rounded = Math.round(amount);
  const absFormatted = Math.abs(rounded).toLocaleString('en-US');
  return `PKR ${absFormatted}`;
}

export function buildInquirySubject(branchFocus?: string): string {
  const scopePart = branchFocus ? ` · ${branchFocus}` : '';
  return `${CLIENT_PROFILE.brandName} × ${REX_MEDIA_CONTACT.agencyName} · Growth Retainer Booking${scopePart}`;
}

export function buildInquiryBody(params?: {
  senderName?: string;
  replyContact?: string;
  branchFocus?: string;
  notes?: string;
}): string {
  const servicesSummary = ORDER_GROWTH_TICKET_LINES.map((line) => line.serviceName).join(', ');
  const lines = [
    `Hello ${REX_MEDIA_CONTACT.agencyName} Team,`,
    '',
    `We reviewed the 8 Chapter Digital Growth Proposal for ${CLIENT_PROFILE.brandName} (${CLIENT_PROFILE.cityRegion}).`,
    `Confirmed Monthly Retainer: ${formatPkr(CLIENT_PROFILE.confirmedMonthlyRetainerPkr)} / month (paid advertising spend separate).`,
    `Included Growth Architecture: ${servicesSummary}.`,
  ];

  if (params?.branchFocus) {
    lines.push(`Branch Focus: ${params.branchFocus}`);
  }
  if (params?.senderName) {
    lines.push(`Contact Name: ${params.senderName}`);
  }
  if (params?.replyContact) {
    lines.push(`Preferred Reply Contact: ${params.replyContact}`);
  }
  if (params?.notes?.trim()) {
    lines.push(`Notes & Audit Questions: ${params.notes.trim()}`);
  }

  lines.push(
    '',
    'Please share available slots to complete the Historical Insights audit, website review, and Month 1 kickoff.'
  );

  return lines.join('\n');
}

export function buildMailtoUrl(subject: string, body: string): string {
  return `mailto:${REX_MEDIA_CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildGmailWebUrl(subject: string, body: string): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    REX_MEDIA_CONTACT.email
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildZohoWebUrl(subject: string, body: string): string {
  return `https://mail.zoho.com/zm/#compose?to=${encodeURIComponent(
    REX_MEDIA_CONTACT.email
  )}&subject=${encodeURIComponent(subject)}&content=${encodeURIComponent(body)}`;
}

export function buildOutlookWebUrl(subject: string, body: string): string {
  return `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(
    REX_MEDIA_CONTACT.email
  )}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildWhatsAppBookingUrl(body: string): string {
  return `${REX_MEDIA_CONTACT.whatsappHref}?text=${encodeURIComponent(body)}`;
}
