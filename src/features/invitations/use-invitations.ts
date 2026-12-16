import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  invitationsApi,
  type Invitation,
  type NearbyRequest,
  type DeclineReason,
} from '@/api/invitations-api';
import { invalidateRequestState } from '@/features/requests/invalidate-request-state';

import { invitationKeys } from './invitation-keys';

export { invitationKeys };

/**
 * Hook to fetch incoming invitations for the current donor.
 */
export function useIncomingInvitations() {
  return useQuery({
    queryKey: invitationKeys.incoming(),
    queryFn: invitationsApi.getIncomingInvitations,
    refetchInterval: 30000, // Refresh every 30s
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook to fetch invitation detail.
 */
export function useInvitationDetail(invitationId: string) {
  return useQuery({
    queryKey: invitationKeys.detail(invitationId),
    queryFn: () => invitationsApi.getInvitationDetail(invitationId),
    enabled: !!invitationId,
    refetchInterval: 30000, // Questions, answers and withdrawals arrive while it is open
  });
}

/**
 * Hook to find an invitation by request ID from the incoming invitations list.
 * Used when navigating from notifications that only have requestId.
 */
export function useInvitationByRequestId(requestId: string | undefined) {
  const { data: invitations, isLoading, isError } = useIncomingInvitations();

  const invitation = requestId
    ? invitations?.find((inv) => inv.requestId === requestId)
    : undefined;

  return {
    data: invitation,
    isLoading,
    isError,
    invitationId: invitation?.id,
  };
}

/**
 * Hook to fetch nearby open requests.
 */
export function useNearbyRequests(
  latitude?: number,
  longitude?: number,
  radiusKm: number = 10
) {
  return useQuery({
    queryKey: [...invitationKeys.nearbyRequests(), latitude, longitude, radiusKm],
    queryFn: () => invitationsApi.getNearbyRequests(latitude, longitude, radiusKm),
    enabled: latitude !== undefined && longitude !== undefined,
    refetchInterval: 60000, // Refresh every minute
  });
}

/**
 * Hook to fetch invitations for a specific request (requester's view).
 */
export function useRequestInvitations(requestId: string | undefined) {
  return useQuery({
    queryKey: invitationKeys.forRequest(requestId!),
    queryFn: () => invitationsApi.getRequestInvitations(requestId!),
    enabled: !!requestId,
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}

/**
 * Hook to accept an invitation.
 */
export function useAcceptInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invitationId: string) => invitationsApi.acceptInvitation(invitationId),
    onSuccess: () => invalidateRequestState(queryClient),
  });
}

/**
 * Hook to decline an invitation.
 */
export function useDeclineInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      invitationId,
      reason,
      shareReason,
    }: {
      invitationId: string;
      reason?: DeclineReason;
      shareReason?: boolean;
    }) => invitationsApi.declineInvitation(invitationId, reason, shareReason),
    onSuccess: () => invalidateRequestState(queryClient),
  });
}

/**
 * Hook to ask a question before accepting.
 */
export function useAskQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      invitationId,
      question,
    }: {
      invitationId: string;
      question: string;
    }) => invitationsApi.askQuestion(invitationId, question),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: invitationKeys.all }),
  });
}

/**
 * Hook to answer a donor's question.
 */
export function useAnswerQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      questionId,
      answer,
    }: {
      questionId: string;
      answer: string;
    }) => invitationsApi.answerQuestion(questionId, answer),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: invitationKeys.all }),
  });
}

/**
 * Hook to send invitations to donors.
 */
export function useSendInvitations() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      requestId,
      donorIds,
    }: {
      requestId: string;
      donorIds: string[];
    }) => invitationsApi.sendInvitations(requestId, donorIds),
    onSuccess: () => invalidateRequestState(queryClient),
  });
}

/**
 * Hook to withdraw an invitation.
 */
export function useWithdrawInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      requestId,
      donorId,
    }: {
      requestId: string;
      donorId: string;
    }) => invitationsApi.withdrawInvitation(requestId, donorId),
    onSuccess: () => invalidateRequestState(queryClient),
  });
}

/**
 * Hook to schedule a donation.
 *
 * Donors call this to schedule their own donation time.
 * Requesters can call this with donorId to schedule on behalf of a donor.
 */
export function useScheduleRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      requestId,
      scheduledTime,
      donorId,
    }: {
      requestId: string;
      scheduledTime: string;
      donorId?: string;
    }) => invitationsApi.scheduleRequest(requestId, scheduledTime, donorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invitationKeys.all });
    },
  });
}

/**
 * Hook to renotify donors.
 */
export function useRenotifyDonors() {
  return useMutation({
    mutationFn: (requestId: string) => invitationsApi.renotifyDonors(requestId),
  });
}

// Re-export types
export type { Invitation, NearbyRequest, DeclineReason };
