import { useQuery } from '@tanstack/react-query';

import { searchApi } from '@/api/search-api';
import type { NearbyDonorSearchRequest } from '@/api/schemas';

export type SearchFilters = {
  bloodGroup?: string;
  verifiedOnly: boolean;
  availableOnly: boolean;
  radiusKm: number;
};

export type SearchLocation = {
  latitude: number;
  longitude: number;
  city?: string;
};

type UseSearchParams = {
  location: SearchLocation | null;
  filters: SearchFilters;
  enabled?: boolean;
};

/**
 * Search for nearby donors based on location and filters.
 * Query is disabled until location is provided.
 */
export function useDonorSearch({ location, filters, enabled = true }: UseSearchParams) {
  return useQuery({
    queryKey: ['donor-search', location, filters],
    queryFn: async () => {
      if (!location) {
        throw new Error('Location is required for search');
      }

      const request: NearbyDonorSearchRequest = {
        latitude: location.latitude,
        longitude: location.longitude,
        bloodGroup: filters.bloodGroup as any,
        isVerified: filters.verifiedOnly ? true : undefined,
        isAvailable: filters.availableOnly ? true : undefined,
        initialRadiusKm: filters.radiusKm,
        maxRadiusKm: 80,
        length: 20,
      };

      return searchApi.searchNearbyDonors(request);
    },
    enabled: enabled && location !== null,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  });
}
