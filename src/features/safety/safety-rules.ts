import type { BlockedUser, ReportReason } from '@/api/safety-api';

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'HARASSMENT', label: 'Harassment or threats' },
  { value: 'FAKE_REQUEST', label: 'Fake blood request' },
  { value: 'SCAM', label: 'Asking for money or a scam' },
  { value: 'SPAM', label: 'Spam' },
  { value: 'INAPPROPRIATE_CONTENT', label: 'Inappropriate messages' },
  { value: 'OTHER', label: 'Something else' },
];

/** Older reports may have reasons that can no longer be chosen. */
export function getReportReasonLabel(reason: string): string {
  return REPORT_REASONS.find(({ value }) => value === reason)?.label ?? 'Something else';
}

export function isBlockedByMe(blocked: BlockedUser[] | undefined, userId: string | undefined): boolean {
  return !!userId && (blocked ?? []).some((person) => person.userId === userId);
}

export function formatBlockedDate(blockedAt: string | null | undefined): string {
  const date = blockedAt ? new Date(blockedAt) : null;
  if (!date || Number.isNaN(date.getTime())) return 'Blocked';
  return `Blocked ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;
}
