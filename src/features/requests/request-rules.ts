import type { BloodRequestView } from '@/api/requests-api';

type RequestStatus = BloodRequestView['status'];

/** Backend limit (app.request.max-lead-days). */
const MAX_LEAD_DAYS = 30;

export function getLatestNeededBy(now: Date = new Date()): Date {
  return new Date(now.getTime() + MAX_LEAD_DAYS * 24 * 60 * 60 * 1000);
}

/** Why this "needed by" time can't be requested, or null when it is fine. */
export function getNeededByError(neededBy: Date, now: Date = new Date()): string | null {
  if (neededBy.getTime() <= now.getTime()) {
    return 'The date and time you picked have already passed. Please pick a later time.';
  }
  if (neededBy.getTime() > getLatestNeededBy(now).getTime()) {
    return `Blood can be requested at most ${MAX_LEAD_DAYS} days ahead.`;
  }
  return null;
}

/** Mirrors the backend: once a donor reports a donation it must be confirmed or disputed instead. */
export function canCancelRequest(status: RequestStatus): boolean {
  return status === 'PENDING' || status === 'ACCEPTED';
}

/** The request ended without being fulfilled, so nobody can act on it anymore. */
export function isRequestClosed(status: RequestStatus): boolean {
  return status === 'CANCELLED' || status === 'EXPIRED';
}

/** Text of the REQUEST_CLOSED notification, which goes to donors who accepted. */
export function getClosedNoticeText(payload: { reason?: string; requesterName?: string }): string {
  const event =
    payload.reason === 'EXPIRED'
      ? `The blood request from ${payload.requesterName || 'the requester'} that you accepted has expired.`
      : `${payload.requesterName || 'The requester'} cancelled the blood request you accepted.`;
  return `${event} You no longer need to donate.`;
}
