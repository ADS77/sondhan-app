import type { AcceptanceView, BloodRequestView } from '@/api/requests-api';

/** Backend limit for completion notes, reviews and dispute reasons. */
export const MAX_DONATION_TEXT_LENGTH = 500;

type CompletableRequest = Pick<BloodRequestView, 'status' | 'acceptedDonorId'>;
type ReviewableRequest = Pick<BloodRequestView, 'status'> & { requester: { id: string } };
type RequestWithDonors = Pick<BloodRequestView, 'acceptedDonorId'> & {
  acceptances: Pick<AcceptanceView, 'donorId' | 'donorName'>[];
};

/** Mirrors the backend: only the accepted donor, and only while ACCEPTED. */
export function canMarkComplete(
  request: CompletableRequest | undefined,
  userId: string | undefined
): boolean {
  return !!request && !!userId && request.status === 'ACCEPTED' && request.acceptedDonorId === userId;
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

export function getAcceptedDonorName(request: RequestWithDonors | undefined): string {
  const accepted = request?.acceptances.find((a) => a.donorId === request.acceptedDonorId);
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
