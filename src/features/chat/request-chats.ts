/**
 * Chat screen of a request. Each donor has a separate chat with the requester,
 * so the requester passes the donor; a donor always gets their own chat.
 */
export function chatHref(requestId: string, donorId?: string): string {
  const path = `/(activity)/chat/${requestId}`;
  return donorId ? `${path}?donorId=${encodeURIComponent(donorId)}` : path;
}

/** Chat screen of an existing conversation, for callers that only know the chat. */
export function conversationHref(chatId: string): string {
  return `/(activity)/chat/${chatId}?by=chat`;
}

/** Donors who accepted the public request, and so are missing from its invitations. */
export function getDonorsWithoutInvitation<T extends { donorId: string }>(
  acceptances: T[],
  invitations: { donorId: string }[] | undefined
): T[] {
  const invited = new Set((invitations ?? []).map((invitation) => invitation.donorId));
  return acceptances.filter((acceptance) => !invited.has(acceptance.donorId));
}

/** An invitation stays ACCEPTED after its donor withdraws; the request's acceptances tell. */
export function markWithdrawnDonors<T extends { donorId: string; status: string }>(
  invitations: T[],
  acceptances: { donorId: string }[]
): T[] {
  const current = new Set(acceptances.map((acceptance) => acceptance.donorId));
  return invitations.map((invitation) =>
    invitation.status === 'ACCEPTED' && !current.has(invitation.donorId)
      ? { ...invitation, status: 'WITHDRAWN' }
      : invitation
  );
}

type ChatState = { chatId: string; status: string };

/**
 * Closed chats are read-only. The conversation list is refreshed while a chat
 * is on screen, so it wins over the summary the chat was opened with.
 */
export function isChatClosed(opened: ChatState | undefined, conversations: ChatState[] | undefined): boolean {
  const current = conversations?.find((chat) => chat.chatId === opened?.chatId) ?? opened;
  return current?.status === 'CLOSED';
}
