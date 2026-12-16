import type { RegisterRequest } from '@/api/schemas';
import { COUNTRY, type Place } from '@/features/location/place';
import type { BloodGroup } from '@/types/domain';

import type { RegisterValues } from './schemas';

export type UserType = 'donor' | 'requester';

type RegistrationInput = {
  values: RegisterValues;
  /** Already converted to E.164. */
  phone: string;
  place: Place;
  address: string;
  userType: UserType;
};

export function toRegisterRequest({ values, phone, place, address, userType }: RegistrationInput): RegisterRequest {
  return {
    first_name: values.firstName.trim(),
    last_name: values.lastName.trim(),
    email: values.email.toLowerCase().trim(),
    phone,
    password: values.password,
    blood_group: values.bloodGroup as BloodGroup,
    geo_location: {
      address: address.trim() || undefined,
      city: place.city,
      district: place.district,
      country: COUNTRY,
      ...place.coordinates,
    },
    is_available: userType === 'donor',
  };
}
