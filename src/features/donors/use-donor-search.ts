import { useQuery } from '@tanstack/react-query';

import {
  donorsApi,
  type NearbyDonorSearchRequest,
  type NearbyDonorSearchResponse,
} from '@/api/donors-api';

/**
 * Hook for searching nearby donors.
 * Returns donor search results with pagination support.
 *
 * @param request - Search parameters; nothing is searched while this is null
 */
export function useDonorSearch(request: NearbyDonorSearchRequest | null) {
  return useQuery<NearbyDonorSearchResponse>({
    queryKey: ['donors', 'search', request],
    queryFn: () => {
      if (!request) throw new Error('A position is required');
      return donorsApi.searchNearbyDonors(request);
    },
    enabled: request !== null,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook for getting donor detail by ID.
 *
 * @param donorId - Donor user ID
 * @param enabled - Whether the query should run
 */
export function useDonorDetail(donorId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ['donors', donorId],
    queryFn: () => {
      if (!donorId) throw new Error('Donor ID is required');
      return donorsApi.getDonorDetail(donorId);
    },
    enabled: enabled && !!donorId,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}
