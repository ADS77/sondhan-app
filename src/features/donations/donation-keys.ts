/** Query keys for donations. Kept apart from the hooks to avoid import cycles. */
export const donationKeys = {
  all: ['donations'] as const,
  history: () => [...donationKeys.all, 'history'] as const,
  stats: (donorId: string) => [...donationKeys.all, 'stats', donorId] as const,
};
