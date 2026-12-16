import type { AcceptanceView, BloodRequestView } from '@/api/requests-api';

/** Backend limit for completion notes, reviews and dispute reasons. */
export const MAX_DONATION_TEXT_LENGTH = 500;

/** Mirrors the backend: both can rate this long after a donation, then ratings become visible. */
export const DAYS_TO_RATE = 7;

type CompletableRequest = Pick<BloodRequestView, 'status' | 'acceptedDonorId'> & {
  acceptances: Pick<AcceptanceView, 'donorId' | 'status'>[];
};
type ReviewableRequest = Pick<BloodRequestView, 'status'> & { requester: { id: string } };
type RequestWithDonors = Pick<BloodRequestView, 'acceptedDonorId'> & {
  acceptances: Pick<AcceptanceView, 'donorId' | 'donorName'>[];
};

/**
 * Mirrors the backend: any donor who accepted and has not donated yet, even while
 * other units still need donors, but not while a donation is under review. Older requests have no acceptances, only an accepted donor.
 */
export function canMarkComplete(
  request: CompletableRequest | undefined,
  userId: string | undefined
): boolean {
  if (!request || !userId) return false;
  if (request.status !== 'PENDING' && request.status !== 'ACCEPTED') return false;
  if (request.acceptances.length === 0) return request.acceptedDonorId === userId;
  return request.acceptances.some((a) => a.donorId === userId && a.status === 'ACTIVE');
}

/** Mirrors the backend: only the requester may approve or dispute, and only while awaiting approval. */
export function canReviewDonation(
  request: ReviewableRequest | undefined,
  userId: string | undefined
): boolean {
  return (
    !!request && !!userId && request.status === 'PENDING_APPROVAL' && request.requester.id === userId
  );
}

/** Pass `donorId` once a donation is approved: the request then points at the next donor. */
export function getAcceptedDonorName(
  request: RequestWithDonors | undefined,
  donorId: string | null | undefined = request?.acceptedDonorId
): string {
  const accepted = request?.acceptances.find((a) => a.donorId === donorId);
  return accepted?.donorName || 'Donor';
}

/** The backend has no hospital field, so the hospital travels in the notes. */
export function buildCompletionNotes(hospitalName: string, note: string): string | undefined {
  const hospital = hospitalName.trim();
  const notes = [hospital && `Hospital: ${hospital}`, note.trim()].filter(Boolean).join('\n');
  return notes ? notes.slice(0, MAX_DONATION_TEXT_LENGTH) : undefined;
}

/** The backend stores one reason string, so the details are appended to it. */
export function buildDisputeReason(reason: string, details: string): string {
  const trimmed = details.trim();
  return (trimmed ? `${reason}: ${trimmed}` : reason).slice(0, MAX_DONATION_TEXT_LENGTH);
}
