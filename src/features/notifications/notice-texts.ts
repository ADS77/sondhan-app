type Payload = Record<string, unknown>;

/** `role` says what the reader was in the donation, so the other one gave the stars. */
export function getRatingNoticeText(payload: Payload): string {
  const rater = payload.role === 'DONOR' ? 'The requester' : 'The donor';
  return typeof payload.stars === 'number'
    ? `${rater} gave you ${payload.stars} of 5 stars.`
    : `${rater} rated you.`;
}

export function getPointsNoticeText(payload: Payload): string {
  const earned = typeof payload.points === 'number' ? `${payload.points} points` : 'points';
  return typeof payload.level === 'string'
    ? `You earned ${earned} and reached level ${payload.level}. Thank you!`
    : `You earned ${earned}. Thank you!`;
}

/** `badges` are the titles, already joined by the server. */
export function getBadgeNoticeText(payload: Payload): string {
  return typeof payload.badges === 'string' ? `You earned: ${payload.badges}` : 'You earned a badge';
}

/** Sent for approved and for rejected documents. */
export function getDocumentNoticeText(payload: Payload): string {
  const document = payload.docType === 'BLOOD_REPORT' ? 'blood report' : 'document';
  return payload.decision === 'REJECTED'
    ? `Your ${document} was not accepted. Tap to see why.`
    : `Your ${document} has been verified`;
}

/** Sent to both people after an admin decided; an approved donor gets DONATION_APPROVED instead. */
export function getDisputeNoticeText(payload: Payload): string {
  const note = typeof payload.note === 'string' && payload.note ? ` Reason: ${payload.note}` : '';
  if (payload.resolution !== 'REJECTED') {
    return `Our team checked the donation you disputed and confirmed it.${note}`;
  }
  if (payload.role === 'DONOR') {
    return `Our team could not confirm your donation, so it does not count.${note}`;
  }
  const request =
    payload.requestStatus === 'CANCELLED'
      ? ' Your request is closed. Create a new one if you still need blood.'
      : ' Your request is open for other donors again.';
  return `Our team agreed that the donation did not take place.${request}${note}`;
}
