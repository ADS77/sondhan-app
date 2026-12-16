import type { UpdateProfileRequest } from '@/api/user-api';
import { COUNTRY, type Place } from '@/features/location/place';
import type { BloodGroup } from '@/types/domain';

type ProfileForm = {
  firstName: string;
  lastName: string;
  bloodGroup: BloodGroup;
  place: Place;
  address: string;
};

/**
 * The server keeps whatever is left out. It needs a city to store a location,
 * and does not know the blood group `UNKNOWN`.
 */
export function toProfileUpdate({ firstName, lastName, bloodGroup, place, address }: ProfileForm): UpdateProfileRequest {
  return {
    first_name: firstName.trim(),
    last_name: lastName.trim(),
    bloodGroup: bloodGroup === 'UNKNOWN' ? undefined : bloodGroup,
    geoLocation: place.city
      ? {
          city: place.city,
          district: place.district || undefined,
          country: COUNTRY,
          address: address.trim(),
          ...place.coordinates,
        }
      : undefined,
  };
}
