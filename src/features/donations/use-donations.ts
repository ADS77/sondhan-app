import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  donationsApi,
  type Donation,
  type DonationStatus,
  type DonorStats,
  type MarkCompleteRequest,
  type ApprovalRequest,
  type DisputeRequest,
  type DisputeReason,
} from '@/api/donations-api';
import { invitationKeys } from '@/features/invitations/use-invitations';

/** Query keys for donations */
export const donationKeys = {
  all: ['donations'] as const,
  history: () => [...donationKeys.all, 'history'] as const,
  stats: (donorId: string) => [...donationKeys.all, 'stats', donorId] as const,
};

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
    onSuccess: () => {
      // Invalidate donation history and invitations
      queryClient.invalidateQueries({ queryKey: donationKeys.all });
      queryClient.invalidateQueries({ queryKey: invitationKeys.all });
    },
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
    onSuccess: () => {
      // Invalidate donation history and stats
      queryClient.invalidateQueries({ queryKey: donationKeys.all });
    },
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: donationKeys.all });
    },
  });
}

// Re-export types
export type {
  Donation,
  DonationStatus,
  DonorStats,
  MarkCompleteRequest,
  ApprovalRequest,
  DisputeRequest,
  DisputeReason,
};
