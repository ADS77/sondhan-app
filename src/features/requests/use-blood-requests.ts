import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  requestsApi,
  type BloodRequestView,
  type BloodRequestListParams,
  type CreateBloodRequestDto,
  type WithdrawalReason,
} from '@/api/requests-api';
import { invitationKeys } from '@/features/invitations/use-invitations';

/** Query keys for blood requests */
export const requestKeys = {
  all: ['requests'] as const,
  lists: () => [...requestKeys.all, 'list'] as const,
  list: (params: BloodRequestListParams) => [...requestKeys.lists(), params] as const,
  details: () => [...requestKeys.all, 'detail'] as const,
  detail: (id: string) => [...requestKeys.details(), id] as const,
};

/**
 * Hook to fetch paginated blood requests.
 */
export function useBloodRequests(params: BloodRequestListParams = {}) {
  return useQuery({
    queryKey: requestKeys.list(params),
    queryFn: () => requestsApi.listBloodRequests(params),
    staleTime: 1000 * 60, // 1 minute
  });
}

/**
 * Hook to fetch user's own requests.
 */
export function useMyRequests(page = 0, size = 10) {
  return useBloodRequests({ scope: 'MINE', page, size });
}

/**
 * Hook to fetch requests user has accepted as donor.
 */
export function useAcceptedRequests(page = 0, size = 10) {
  return useBloodRequests({ scope: 'ACCEPTED', page, size });
}

/**
 * Hook to fetch open requests (donor feed).
 */
export function useOpenRequests(page = 0, size = 10) {
  return useBloodRequests({ scope: 'OPEN', page, size });
}

/**
 * Hook to fetch blood request detail.
 */
export function useBloodRequestDetail(id: string | undefined) {
  return useQuery({
    queryKey: requestKeys.detail(id!),
    queryFn: () => requestsApi.getBloodRequestDetail(id!),
    enabled: !!id,
    staleTime: 1000 * 30, // 30 seconds
  });
}

/**
 * Hook to create a blood request.
 */
export function useCreateBloodRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateBloodRequestDto) => requestsApi.createBloodRequest(request),
    onSuccess: () => {
      // Invalidate all request lists
      queryClient.invalidateQueries({ queryKey: requestKeys.lists() });
    },
  });
}

/**
 * Hook to cancel a blood request.
 */
export function useCancelBloodRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => requestsApi.cancelBloodRequest(id),
    onSuccess: (_, id) => {
      // Invalidate detail and lists
      queryClient.invalidateQueries({ queryKey: requestKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: requestKeys.lists() });
    },
  });
}

/**
 * Hook to accept a blood request as donor.
 */
export function useAcceptBloodRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => requestsApi.acceptBloodRequest(id),
    onSuccess: (_, id) => {
      // Invalidate detail and lists
      queryClient.invalidateQueries({ queryKey: requestKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: requestKeys.lists() });
    },
  });
}

/**
 * Hook to withdraw acceptance from a blood request.
 *
 * Allows donor to withdraw before donation is completed.
 * Triggers DONOR_WITHDREW notification to requester.
 */
export function useWithdrawAcceptance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      reason,
    }: {
      id: string;
      reason?: WithdrawalReason;
    }) => requestsApi.withdrawAcceptance(id, reason),
    onSuccess: (_, { id }) => {
      // Invalidate request detail and lists
      queryClient.invalidateQueries({ queryKey: requestKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: requestKeys.lists() });
      // Also invalidate invitations since status may change
      queryClient.invalidateQueries({ queryKey: invitationKeys.all });
    },
  });
}

// Re-export types
export type { BloodRequestView, BloodRequestListParams, CreateBloodRequestDto, WithdrawalReason };
