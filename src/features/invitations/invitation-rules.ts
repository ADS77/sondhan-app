type Question = { question: string; answer?: string | null };

/** Request states in which the backend still lets donors join. */
const SEARCHING_STATUSES = ['PENDING', 'PENDING_APPROVAL', 'DISPUTED'];

/** A pending invitation waits on the requester, not the donor, while a question is unanswered. */
export function getInvitationDisplayStatus(invitation: {
  status: string;
  latestQuestion?: Question | null;
}): string {
  const awaitsReply = !!invitation.latestQuestion && !invitation.latestQuestion.answer;
  return invitation.status === 'PENDING' && awaitsReply ? 'QUESTION' : invitation.status;
}

/** Mirrors the backend: the last question has to be answered before the next one. */
export function canAskQuestion(latestQuestion: Question | null | undefined): boolean {
  return !latestQuestion || !!latestQuestion.answer;
}

/** Why the donor can no longer answer this invitation, or null while they can. */
export function getClosedInvitationText(status: string | undefined): string | null {
  switch (status) {
    case 'WITHDRAWN':
      return 'This invitation was withdrawn. No action is needed.';
    case 'EXPIRED':
      return 'This invitation has expired.';
    case 'DECLINED':
      return 'You declined this invitation.';
    default:
      return null;
  }
}

/** The backend skips donors who can't be invited, so "no error" does not mean "sent". */
export function getInviteNotice(sentCount: number): { sent: boolean; message: string } {
  return sentCount > 0
    ? { sent: true, message: "Invitation sent! We'll notify you when they respond." }
    : {
        sent: false,
        message: "This donor can't be invited. They were already invited, or aren't available right now.",
      };
}

/** The requester's own requests that can still take another donor. */
export function getRequestsToInviteTo<T extends { status: string; remainingUnits: number }>(
  requests: T[] | undefined
): T[] {
  return (requests ?? []).filter(
    (request) => SEARCHING_STATUSES.includes(request.status) && request.remainingUnits > 0
  );
}
