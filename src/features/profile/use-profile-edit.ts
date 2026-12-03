import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  userApi,
  type UpdateProfileRequest,
  type LocationUpdateRequest,
  type PrivacySettings,
} from '@/api/user-api';
import { useSessionStore } from '@/stores/session-store';

/** Query keys for user-related data */
export const userKeys = {
  all: ['user'] as const,
  profile: () => [...userKeys.all, 'me'] as const,
  privacy: () => [...userKeys.all, 'privacy'] as const,
};

/**
 * Hook for updating user profile.
 * Invalidates profile cache and refreshes session on success.
 */
export function useProfileEdit() {
  const queryClient = useQueryClient();
  const refreshProfile = useSessionStore((state) => state.refreshProfile);

  const mutation = useMutation({
    mutationFn: (request: UpdateProfileRequest) => userApi.updateUserProfile(request),
    onSuccess: async () => {
      // Invalidate any cached profile data
      await queryClient.invalidateQueries({ queryKey: userKeys.profile() });
      // Refresh the session store profile
      await refreshProfile();
    },
  });

  return mutation;
}

/**
 * Hook for updating user location coordinates.
 * Used for location freshness tracking.
 */
export function useLocationUpdate() {
  const queryClient = useQueryClient();
  const refreshProfile = useSessionStore((state) => state.refreshProfile);

  return useMutation({
    mutationFn: (request: LocationUpdateRequest) => userApi.updateLocation(request),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: userKeys.profile() });
      await refreshProfile();
    },
  });
}

/**
 * Hook for fetching privacy settings.
 */
export function usePrivacySettings() {
  return useQuery({
    queryKey: userKeys.privacy(),
    queryFn: userApi.getPrivacySettings,
  });
}

/**
 * Hook for updating privacy settings.
 */
export function usePrivacySettingsUpdate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: Partial<PrivacySettings>) => userApi.updatePrivacySettings(request),
    onSuccess: (data) => {
      // Update the cache with the new settings
      queryClient.setQueryData(userKeys.privacy(), data);
    },
  });
}

/**
 * Hook for toggling donor availability.
 */
export function useAvailabilityToggle() {
  const queryClient = useQueryClient();
  const refreshProfile = useSessionStore((state) => state.refreshProfile);

  return useMutation({
    mutationFn: (isAvailable: boolean) => userApi.updateUserProfile({ is_available: isAvailable }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: userKeys.profile() });
      await refreshProfile();
    },
  });
}
