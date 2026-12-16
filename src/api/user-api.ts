import type { BloodGroup } from '@/types/domain';

import { apiClient } from './client';
import { parsePayload, unwrapEnvelope } from './envelope';
import { userProfileSchema, type UserProfile } from './schemas';

/**
 * User Profile API
 *
 * Server endpoints (/api/user):
 * - GET /me - Get current user profile
 * - PUT /me - Update current user profile
 * - POST /location - Update user location
 * - GET /me/data-export - Everything stored about the caller
 * - DELETE /me - Delete the account
 */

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
    /** Empty text removes the address. */
    address?: string;
    city: string;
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

/** Location update request */
export type LocationUpdateRequest = {
  latitude: number;
  longitude: number;
};

/**
 * Update user location coordinates.
 * Used for location freshness tracking.
 *
 * @param data - Latitude and longitude
 */
export async function updateLocation(data: LocationUpdateRequest): Promise<void> {
  await apiClient.post('/api/user/location', data);
}

/** The caller's own data, passed on as it is. */
export async function exportMyData(): Promise<unknown> {
  const response = await apiClient.get('/api/user/me/data-export');
  return unwrapEnvelope(response.data);
}

export async function deleteMyAccount(): Promise<void> {
  await apiClient.delete('/api/user/me');
}

export const userApi = {
  fetchCurrentUser,
  updateUserProfile,
  updateLocation,
  exportMyData,
  deleteMyAccount,
};
