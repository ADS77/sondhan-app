type Payload = Record<string, unknown>;

/** `role` says what the reader was in the donation, so the other one gave the stars. */
export function getRatingNoticeText(payload: Payload): string {
  const rater = payload.role === 'DONOR' ? 'The requester' : 'The donor';
  return typeof payload.stars === 'number'
    ? `${rater} gave you ${payload.stars} of 5 stars.`
    : `${rater} rated you.`;
}

/** Sent for approved and for rejected documents. */
export function getDocumentNoticeText(payload: Payload): string {
  const document = payload.docType === 'BLOOD_REPORT' ? 'blood report' : 'document';
  return payload.decision === 'REJECTED'
    ? `Your ${document} was not accepted. Please upload a new one.`
    : `Your ${document} has been verified`;
}
