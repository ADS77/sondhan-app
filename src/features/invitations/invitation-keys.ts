/** Query keys for invitations. Kept apart from the hooks to avoid import cycles. */
export const invitationKeys = {
  all: ['invitations'] as const,
  incoming: () => [...invitationKeys.all, 'incoming'] as const,
  detail: (id: string) => [...invitationKeys.all, 'detail', id] as const,
  nearbyRequests: () => [...invitationKeys.all, 'nearbyRequests'] as const,
  forRequest: (requestId: string) => [...invitationKeys.all, 'forRequest', requestId] as const,
};
