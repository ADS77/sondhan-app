import { DISTRICTS, findDistrict } from '@/data/bangladesh-locations';

export type Coordinates = { latitude: number; longitude: number };

/** A town picked from our lists, plus the device position if it belongs to that town. */
export type Place = { district: string; city: string; coordinates?: Coordinates };

/** The address parts the phone returns. Which part holds the district differs per phone. */
export type GeocodedAddress = {
  city?: string | null;
  district?: string | null;
  subregion?: string | null;
};

export const COUNTRY = 'Bangladesh';

/** Newer official spellings, which phones return, for the names in our lists. */
const RENAMED: Record<string, string> = {
  chattogram: 'Chittagong',
  cumilla: 'Comilla',
  bogura: 'Bogra',
  jashore: 'Jessore',
  barisal: 'Barishal',
  'chapai nawabganj': 'Chapainawabganj',
  netrakona: 'Netrokona',
  jhalakathi: 'Jhalokati',
  zianagar: 'Indurkani',
  'dakshin sunamganj': 'Shantiganj',
};

const COORDINATE_SCALE = 1_000_000;

function toListName(name: string | null | undefined): string {
  const plain = (name ?? '').replace(/\s+(district|zila|upazila|city|sadar)$/i, '').trim();
  return RENAMED[plain.toLowerCase()] ?? plain;
}

/** Finds the detected address in our lists; parts we do not know stay empty. */
export function matchPlace(address: GeocodedAddress): Pick<Place, 'district' | 'city'> {
  const names = [address.subregion, address.city].map(toListName).filter(Boolean);
  const district = names
    .map((name) => DISTRICTS.find((known) => known.name.toLowerCase() === name.toLowerCase()))
    .find(Boolean);
  if (!district) {
    return { district: '', city: '' };
  }

  const city = [address.city, address.district]
    .map((name) => toListName(name).toLowerCase())
    .filter(Boolean)
    .map((name) => district.cities.find((known) => toListName(known).toLowerCase() === name))
    .find(Boolean);
  return { district: district.name, city: city ?? '' };
}

/** The backend accepts at most 6 decimal places. */
export function roundCoordinates({ latitude, longitude }: Coordinates): Coordinates {
  return {
    latitude: Math.round(latitude * COORDINATE_SCALE) / COORDINATE_SCALE,
    longitude: Math.round(longitude * COORDINATE_SCALE) / COORDINATE_SCALE,
  };
}

/**
 * Picking another town means the device position is no longer about this place.
 * Filling in a town we could not recognize keeps it.
 */
function keepCoordinates(place: Place, previous: string, next: string): Pick<Place, 'coordinates'> {
  return previous && previous !== next ? {} : { coordinates: place.coordinates };
}

export function withDistrict(place: Place, district: string): Place {
  if (district === place.district) {
    return place;
  }
  const keepsCity = findDistrict(district)?.cities.includes(place.city) ?? false;
  return { district, city: keepsCity ? place.city : '', ...keepCoordinates(place, place.district, district) };
}

export function withCity(place: Place, city: string): Place {
  return { district: place.district, city, ...keepCoordinates(place, place.city, city) };
}

export type PlaceErrors = { district?: string; city?: string };

export function getPlaceErrors(place: Place): PlaceErrors {
  return {
    ...(place.district ? {} : { district: 'Select a district' }),
    ...(place.city ? {} : { city: 'Select a city or upazila' }),
  };
}

export function hasPlaceErrors(errors: PlaceErrors): boolean {
  return Boolean(errors.district || errors.city);
}
