/** Query keys for home. Kept apart from the hooks to avoid import cycles. */
export const homeKeys = {
  all: ['home'] as const,
  dashboard: (lat: number, lng: number) => [...homeKeys.all, 'dashboard', lat, lng] as const,
  nearbyDonors: (lat: number, lng: number) => [...homeKeys.all, 'donors', lat, lng] as const,
  bloodGroupStats: (lat: number, lng: number) => [...homeKeys.all, 'stats', lat, lng] as const,
  activeRequests: () => [...homeKeys.all, 'requests'] as const,
};
