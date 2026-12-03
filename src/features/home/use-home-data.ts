import { useQuery } from '@tanstack/react-query';

import { donorsApi, type DonorSearchDocument, type NearbyDonorSearchResponse } from '@/api/donors-api';
import { requestsApi, type BloodRequestView } from '@/api/requests-api';
import { useSessionStore } from '@/stores/session-store';
import type { BloodGroup } from '@/types/domain';

/** Query keys for home */
export const homeKeys = {
  all: ['home'] as const,
  nearbyDonors: (lat: number, lng: number) => [...homeKeys.all, 'donors', lat, lng] as const,
  bloodGroupStats: (lat: number, lng: number) => [...homeKeys.all, 'stats', lat, lng] as const,
  activeRequests: () => [...homeKeys.all, 'requests'] as const,
};

const BLOOD_GROUPS: BloodGroup[] = [
  'A_POSITIVE',
  'A_NEGATIVE',
  'B_POSITIVE',
  'B_NEGATIVE',
  'AB_POSITIVE',
  'AB_NEGATIVE',
  'O_POSITIVE',
  'O_NEGATIVE',
];

const BLOOD_GROUP_LABELS: Record<BloodGroup, string> = {
  A_POSITIVE: 'A+',
  A_NEGATIVE: 'A−',
  B_POSITIVE: 'B+',
  B_NEGATIVE: 'B−',
  AB_POSITIVE: 'AB+',
  AB_NEGATIVE: 'AB−',
  O_POSITIVE: 'O+',
  O_NEGATIVE: 'O−',
  UNKNOWN: '?',
};

export type BloodGroupStats = {
  type: string;
  bloodGroup: BloodGroup;
  count: number;
  low: boolean;
};

/**
 * Hook to fetch nearby donors for home screen.
 * Uses user's profile location or defaults.
 */
export function useNearbyDonors() {
  const profile = useSessionStore((state) => state.profile);
  const latitude = profile?.location?.latitude ?? 23.7465;
  const longitude = profile?.location?.longitude ?? 90.376;

  return useQuery<DonorSearchDocument[]>({
    queryKey: homeKeys.nearbyDonors(latitude, longitude),
    queryFn: async () => {
      const result = await donorsApi.searchNearbyDonors({
        latitude,
        longitude,
        isAvailable: true,
        length: 5,
        maxRadiusKm: 10,
      });
      return result.donors;
    },
    enabled: !!latitude && !!longitude,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to fetch blood group statistics for home screen.
 * Returns count of available donors per blood group.
 */
export function useBloodGroupStats() {
  const profile = useSessionStore((state) => state.profile);
  const latitude = profile?.location?.latitude ?? 23.7465;
  const longitude = profile?.location?.longitude ?? 90.376;

  return useQuery<BloodGroupStats[]>({
    queryKey: homeKeys.bloodGroupStats(latitude, longitude),
    queryFn: async () => {
      // Fetch donors for all blood groups in parallel
      const promises = BLOOD_GROUPS.map((bloodGroup) =>
        donorsApi
          .searchNearbyDonors({
            latitude,
            longitude,
            bloodGroup,
            isAvailable: true,
            length: 100,
            maxRadiusKm: 10,
          })
          .then((result) => ({
            type: BLOOD_GROUP_LABELS[bloodGroup],
            bloodGroup,
            count: result.totalHits,
            low: result.totalHits < 5,
          }))
          .catch(() => ({
            type: BLOOD_GROUP_LABELS[bloodGroup],
            bloodGroup,
            count: 0,
            low: true,
          }))
      );

      return Promise.all(promises);
    },
    enabled: !!latitude && !!longitude,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

/**
 * Hook to fetch active requests near user.
 * Shows OPEN requests (ones user could accept as donor).
 */
export function useActiveRequests() {
  return useQuery<BloodRequestView[]>({
    queryKey: homeKeys.activeRequests(),
    queryFn: async () => {
      const result = await requestsApi.listBloodRequests({
        scope: 'OPEN',
        size: 5,
      });
      return result.data;
    },
    staleTime: 1000 * 60, // 1 minute
  });
}

/**
 * Calculate distance between two coordinates in km.
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Format distance for display.
 */
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}
