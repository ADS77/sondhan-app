import type { NearbyDonorSearchRequest } from '@/api/donors-api';
import { BLOOD_GROUPS, type BloodGroup } from '@/types/domain';

export const RADIUS_OPTIONS_KM = [5, 10, 25, 50, 80] as const;
export const DEFAULT_RADIUS_KM = 10;

const MAX_RADIUS_KM = 80;
const MAX_RESULTS = 50;

/** Text, because it travels through the route. */
export type DonorSearchParams = {
  bloodGroup?: string;
  radiusKm?: string;
  isAvailable?: string;
  isVerified?: string;
  latitude?: string;
  longitude?: string;
  locationName?: string;
  /** Found donors are invited to this request. */
  requestId?: string;
};

export function parseBloodGroup(value: string | undefined): BloodGroup | undefined {
  return BLOOD_GROUPS.find((group) => group === value && group !== 'UNKNOWN');
}

function parseRadius(value: string | undefined): number {
  const radius = Number(value);
  return radius > 0 ? Math.min(radius, MAX_RADIUS_KM) : DEFAULT_RADIUS_KM;
}

/** Null when the route has no usable position to search around. */
export function toSearchRequest(params: DonorSearchParams): NearbyDonorSearchRequest | null {
  const latitude = parseFloat(params.latitude ?? '');
  const longitude = parseFloat(params.longitude ?? '');
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return null;
  }
  const radiusKm = parseRadius(params.radiusKm);
  const bloodGroup = parseBloodGroup(params.bloodGroup);
  return {
    latitude,
    longitude,
    ...(bloodGroup && { bloodGroup }),
    // A filter that is off means "everyone", not "only the unavailable ones"
    ...(params.isAvailable === 'true' && { isAvailable: true }),
    ...(params.isVerified === 'true' && { isVerified: true }),
    // The whole radius at once; by default the server stops at the first donors it finds
    initialRadiusKm: radiusKm,
    maxRadiusKm: radiusKm,
    length: MAX_RESULTS,
  };
}
