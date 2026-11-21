import { useMutation, useQueryClient } from '@tanstack/react-query';

import { userApi, type UpdateProfileRequest } from '@/api/user-api';
import { useSessionStore } from '@/stores/session-store';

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
      await queryClient.invalidateQueries({ queryKey: ['user', 'me'] });
      // Refresh the session store profile
      await refreshProfile();
    },
  });

  return mutation;
}
