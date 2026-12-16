import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { safetyApi } from '@/api/safety-api';

const blockedUsersKey = ['safety', 'blocked'] as const;

export function useBlockedUsers() {
  return useQuery({ queryKey: blockedUsersKey, queryFn: safetyApi.getBlockedUsers });
}

/** A block changes which donors, requests, invitations and chats the user sees, so everything reloads. */
export function useBlockUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: safetyApi.blockUser,
    onSuccess: () => void queryClient.invalidateQueries(),
  });
}

export function useUnblockUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: safetyApi.unblockUser,
    onSuccess: () => void queryClient.invalidateQueries(),
  });
}

export function useReportUser() {
  return useMutation({ mutationFn: safetyApi.reportUser });
}
