import { apiClient } from './client';
import { unwrapEnvelope, parsePayload } from './envelope';
import {
  donorSearchResponseSchema,
  type NearbyDonorSearchRequest,
  type NearbyDonorSearchResponse,
} from './schemas';

/**
 * Nearby donor search (requires auth).
 * Returns donors within expanding radius from the given location.
 */
export async function searchNearbyDonors(
  request: NearbyDonorSearchRequest,): Promise<NearbyDonorSearchResponse> {
  const response = await apiClient.post<unknown>('/api/search/donors/nearby', request);
  const unwrapped = unwrapEnvelope(response.data);
  return parsePayload(unwrapped, donorSearchResponseSchema);
}

export const searchApi = {
  searchNearbyDonors,
};
