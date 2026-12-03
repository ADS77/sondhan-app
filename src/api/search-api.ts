import { publicClient } from './public-client';
import { unwrapEnvelope, parsePayload } from './envelope';
import {
  donorSearchResponseSchema,
  type NearbyDonorSearchRequest,
  type NearbyDonorSearchResponse,
} from './schemas';

/**
 * Nearby donor search (public, no auth required).
 * Returns donors within expanding radius from the given location.
 */
export async function searchNearbyDonors(
  request: NearbyDonorSearchRequest,
): Promise<NearbyDonorSearchResponse> {
  const response = await publicClient.post<unknown>('/api/search/donors/nearby', request);
  const unwrapped = unwrapEnvelope(response.data);
  return parsePayload(unwrapped, donorSearchResponseSchema);
}

export const searchApi = {
  searchNearbyDonors,
};
