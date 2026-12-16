import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { privacyApi } from '@/api/privacy-api';

const privacyKey = ['privacy'] as const;

export function usePrivacySettings() {
  return useQuery({ queryKey: privacyKey, queryFn: privacyApi.getSettings });
}

export function useUpdatePrivacy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: privacyApi.updateSettings,
    onSuccess: (saved) => queryClient.setQueryData(privacyKey, saved),
  });
}
