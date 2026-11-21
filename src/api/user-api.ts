import type { BloodGroup } from '@/types/domain';

import { apiClient } from './client';
import { parsePayload, unwrapEnvelope } from './envelope';
import { userProfileSchema, type UserProfile } from './schemas';

/** Session-validation probe: the only endpoint that returns the caller's profile. */
export async function fetchCurrentUser(): Promise<UserProfile> {
  const response = await apiClient.get('/api/user/me');
  return parsePayload(unwrapEnvelope(response.data), userProfileSchema);
}

/** Update profile request (mixed casing per backend contract). */
export type UpdateProfileRequest = {
  first_name?: string;
  last_name?: string;
  bloodGroup?: BloodGroup;
  is_available?: boolean;
  geoLocation?: {
    address?: string;
    city?: string;
    district?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
    zipcode?: string;
  };
  last_donation_date?: string;
};

/**
 * Update the current user's profile.
 * Returns plain text "user updated" message.
 */
export async function updateUserProfile(request: UpdateProfileRequest): Promise<string> {
  const response = await apiClient.put<string>('/api/user/me', request);
  return typeof response.data === 'string' ? response.data : 'Profile updated';
}

export const userApi = {
  fetchCurrentUser,
  updateUserProfile,
};
