import { useState } from 'react';

import { useLocation } from '@/hooks/use-location';

import { roundCoordinates, withCity, withDistrict, type Place } from './place';

const EMPTY_PLACE: Place = { district: '', city: '' };

/** A town the user picks, or fills in from the position of their phone. */
export function usePlace(initialPlace: Place = EMPTY_PLACE) {
  const [place, setPlace] = useState(initialPlace);
  const { requestLocation, isLoading, error } = useLocation();

  const detect = async () => {
    const found = await requestLocation();
    if (found) {
      setPlace({ ...found.place, coordinates: roundCoordinates(found) });
    }
  };

  return {
    place,
    selectDistrict: (district: string) => setPlace((current) => withDistrict(current, district)),
    selectCity: (city: string) => setPlace((current) => withCity(current, city)),
    detect,
    isDetecting: isLoading,
    detectError: error,
  };
}
