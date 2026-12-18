import type { NearbyDonorSearchRequest } from '@/api/donors-api';
import { BLOOD_GROUPS, type BloodGroup } from '@/types/domain';

import { toFilterRequest, type DonorFilterParams } from './donor-filters';

export const RADIUS_OPTIONS_KM = [5, 10, 25, 50, 80] as const;
export const DEFAULT_RADIUS_KM = 10;

const MAX_RADIUS_KM = 80;
const MAX_RESULTS = 50;
/** Donors wanted beyond the units needed, since some will decline. */
const EXTRA_DONORS = 2;
const MAX_MIN_DONORS = 100;
/** The most units one request may ask for, as the server allows. */
export const MAX_UNITS = 20;

/** Text, because it travels through the route. */
export type DonorSearchParams = DonorFilterParams & {
  bloodGroup?: string;
  radiusKm?: string;
  isAvailable?: string;
  /** On unless "false". */
  includeCompatible?: string;
  latitude?: string;
  longitude?: string;
  locationName?: string;
  /** Found donors are invited to this request. */
  requestId?: string;
  /** Units the request needs; 1 without a request. */
  requiredUnits?: string;
};

export function parseBloodGroup(value: string | undefined): BloodGroup | undefined {
  return BLOOD_GROUPS.find((group) => group === value && group !== 'UNKNOWN');
}

function parseRadius(value: string | undefined): number {
  const radius = Number(value);
  return radius > 0 ? Math.min(radius, MAX_RADIUS_KM) : DEFAULT_RADIUS_KM;
}

/** Units from the route, 1 when missing or unusable, at most MAX_UNITS. */
export function parseUnits(value: string | undefined): number {
  const units = Math.floor(Number(value));
  return units > 0 ? Math.min(units, MAX_UNITS) : 1;
}

/**
 * How many donors of the group are wanted before compatible groups are added:
 * the units needed plus a few, since some donors will decline.
 */
export function getMinDonors(requiredUnits: string | undefined): number {
  return Math.min(parseUnits(requiredUnits) + EXTRA_DONORS, MAX_MIN_DONORS);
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
    ...(bloodGroup &&
      params.includeCompatible !== 'false' && { includeCompatible: true, minDonors: getMinDonors(params.requiredUnits) }),
    // A filter that is off means "everyone", not "only the unavailable ones"
    ...(params.isAvailable === 'true' && { isAvailable: true }),
    // Only confirmed accounts can accept a request
    isVerified: true,
    ...toFilterRequest(params),
    // The whole radius at once; by default the server stops at the first donors it finds
    initialRadiusKm: radiusKm,
    maxRadiusKm: radiusKm,
    length: MAX_RESULTS,
  };
}
