import { router } from 'expo-router';
import { useState } from 'react';

import { donorsApi } from '@/api/donors-api';
import { toApiError } from '@/api/errors';
import { getPlaceErrors, hasPlaceErrors } from '@/features/location/place';
import { usePlace } from '@/features/location/use-place';
import { useSessionStore } from '@/stores/session-store';
import type { BloodGroup } from '@/types/domain';

import { NO_FILTERS, toFilterParams, type DonorFilterOptions } from './donor-filters';
import { DEFAULT_RADIUS_KM, parseUnits, type DonorSearchParams } from './search-params';

/** Owns the donor search form. Starts in the user's own town. */
export function useFindDonors(initialBloodGroup: BloodGroup, requestId?: string, requiredUnits?: string) {
  const location = useSessionStore((state) => state.profile?.location);
  const initialPlace = { district: location?.district ?? '', city: location?.city ?? '' };
  const place = usePlace(initialPlace);
  const [bloodGroup, setBloodGroup] = useState(initialBloodGroup);
  const [radiusKm, setRadiusKm] = useState<number>(DEFAULT_RADIUS_KM);
  const [availableOnly, setAvailableOnly] = useState(true);
  const [includeCompatible, setIncludeCompatible] = useState(true);
  // A request decides its own units; otherwise the searcher says how many are needed
  const [units, setUnits] = useState(() => parseUnits(requiredUnits));
  const [filters, setFilters] = useState<DonorFilterOptions>(NO_FILTERS);
  const updateFilters = (change: Partial<DonorFilterOptions>) => setFilters((current) => ({ ...current, ...change }));
  const [showPlaceErrors, setShowPlaceErrors] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const { city, district, coordinates } = place.place;
  const placeErrors = coordinates ? {} : getPlaceErrors(place.place);

  const search = async () => {
    setShowPlaceErrors(true);
    setSearchError(null);
    if (hasPlaceErrors(placeErrors)) {
      return;
    }
    setSearching(true);
    try {
      const center = coordinates ?? (await donorsApi.locatePlace(city, district));
      const params: DonorSearchParams = {
        bloodGroup,
        radiusKm: String(radiusKm),
        isAvailable: String(availableOnly),
        includeCompatible: String(includeCompatible),
        ...toFilterParams(filters),
        latitude: String(center.latitude),
        longitude: String(center.longitude),
        locationName: city || district || 'you',
        ...(requestId && { requestId }),
        requiredUnits: String(units),
      };
      router.push({ pathname: '/(donors)/search-results' as any, params });
    } catch (error) {
      setSearchError(toApiError(error).message);
    } finally {
      setSearching(false);
    }
  };

  return {
    place,
    placeErrors: showPlaceErrors ? placeErrors : undefined,
    bloodGroup,
    setBloodGroup,
    radiusKm,
    setRadiusKm,
    availableOnly,
    setAvailableOnly,
    includeCompatible,
    setIncludeCompatible,
    units,
    setUnits,
    unitsFromRequest: !!requestId && requiredUnits !== undefined,
    filters,
    updateFilters,
    clearFilters: () => setFilters(NO_FILTERS),
    search,
    searching,
    searchError,
  };
}
