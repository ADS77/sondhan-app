import { z } from 'zod';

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
 * - GET /me/privacy - Get privacy settings
 * - PUT /me/privacy - Update privacy settings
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

/** Privacy settings schema */
const privacySettingsSchema = z.object({
  showPhoneNumber: z.boolean().default(true),
  showEmail: z.boolean().default(true),
  showLastDonation: z.boolean().default(true),
  showLocation: z.boolean().default(true),
  allowSearchByPhone: z.boolean().default(true),
  allowSearchByEmail: z.boolean().default(true),
  receiveNotifications: z.boolean().default(true),
  allowChatRequests: z.boolean().default(true),
});

export type PrivacySettings = z.infer<typeof privacySettingsSchema>;

/**
 * Get privacy settings.
 *
 * @returns Privacy settings
 */
export async function getPrivacySettings(): Promise<PrivacySettings> {
  const response = await apiClient.get('/api/user/me/privacy');
  return parsePayload(unwrapEnvelope(response.data), privacySettingsSchema);
}

/**
 * Update privacy settings.
 *
 * @param data - Privacy settings to update
 * @returns Updated privacy settings
 */
export async function updatePrivacySettings(data: Partial<PrivacySettings>): Promise<PrivacySettings> {
  const response = await apiClient.put('/api/user/me/privacy', data);
  return parsePayload(unwrapEnvelope(response.data), privacySettingsSchema);
}

export const userApi = {
  fetchCurrentUser,
  updateUserProfile,
  updateLocation,
  getPrivacySettings,
  updatePrivacySettings,
};
