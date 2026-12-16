import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  donationsApi,
  type Donation,
  type DonorStats,
  type MarkCompleteRequest,
  type ApprovalRequest,
  type DisputeRequest,
  type RatingRequest,
} from '@/api/donations-api';
import { invalidateRequestState } from '@/features/requests/invalidate-request-state';

import { donationKeys } from './donation-keys';

export { donationKeys };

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
    onSuccess: () => invalidateRequestState(queryClient),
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
    onSuccess: () => invalidateRequestState(queryClient),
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
    onSuccess: () => invalidateRequestState(queryClient),
  });
}

/**
 * Hook to rate the requester of a donation (donor only).
 */
export function useRateDonation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ donationId, body }: { donationId: string; body: RatingRequest }) =>
      donationsApi.rateDonation(donationId, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: donationKeys.all }),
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
