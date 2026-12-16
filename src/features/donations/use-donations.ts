import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import {
  donationsApi,
  type Donation,
  type DonorStats,
  type MarkCompleteRequest,
  type ApprovalRequest,
  type DisputeRequest,
} from '@/api/donations-api';
import { activityKeys } from '@/features/activity/use-activity';
import { chatKeys } from '@/features/chat/use-chat';
import { invitationKeys } from '@/features/invitations/use-invitations';
import { requestKeys } from '@/features/requests/request-keys';

/** Query keys for donations */
export const donationKeys = {
  all: ['donations'] as const,
  history: () => [...donationKeys.all, 'history'] as const,
  stats: (donorId: string) => [...donationKeys.all, 'stats', donorId] as const,
};

/** Every donation transition also changes the blood request, its chat and the lists built from it. */
function invalidateDonationState(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: donationKeys.all });
  void queryClient.invalidateQueries({ queryKey: requestKeys.all });
  void queryClient.invalidateQueries({ queryKey: activityKeys.all });
  void queryClient.invalidateQueries({ queryKey: invitationKeys.all });
  void queryClient.invalidateQueries({ queryKey: chatKeys.all });
}

/**
 * Hook to fetch the current user's donation history.
 */
export function useMyDonationHistory(before?: number, size?: number) {
  return useQuery({
    queryKey: [...donationKeys.history(), before, size],
    queryFn: () => donationsApi.getMyDonationHistory(before, size),
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook to fetch donor statistics.
 */
export function useDonorStats(donorId: string) {
  return useQuery({
    queryKey: donationKeys.stats(donorId),
    queryFn: () => donationsApi.getDonorStats(donorId),
    enabled: !!donorId,
  });
}

/**
 * Hook to mark a donation as complete (donor only).
 */
export function useMarkComplete() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      requestId,
      body,
    }: {
      requestId: string;
      body?: MarkCompleteRequest;
    }) => donationsApi.markComplete(requestId, body),
    onSuccess: () => invalidateDonationState(queryClient),
  });
}

/**
 * Hook to approve a donation (requester only).
 */
export function useApproveDonation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      requestId,
      body,
    }: {
      requestId: string;
      body?: ApprovalRequest;
    }) => donationsApi.approveDonation(requestId, body),
    onSuccess: () => invalidateDonationState(queryClient),
  });
}

/**
 * Hook to dispute a donation (requester only).
 */
export function useDisputeDonation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      requestId,
      body,
    }: {
      requestId: string;
      body: DisputeRequest;
    }) => donationsApi.disputeDonation(requestId, body),
    onSuccess: () => invalidateDonationState(queryClient),
  });
}

// Re-export types
export type {
  Donation,
  DonorStats,
  MarkCompleteRequest,
  ApprovalRequest,
  DisputeRequest,
};
