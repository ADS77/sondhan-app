import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  invitationsApi,
  type Invitation,
  type NearbyRequest,
  type DeclineReason,
} from '@/api/invitations-api';
import { activityKeys } from '@/features/activity/use-activity';
import { chatKeys } from '@/features/chat/use-chat';
import { requestKeys } from '@/features/requests/request-keys';

/** Query keys for invitations */
export const invitationKeys = {
  all: ['invitations'] as const,
  incoming: () => [...invitationKeys.all, 'incoming'] as const,
  detail: (id: string) => [...invitationKeys.all, 'detail', id] as const,
  nearbyRequests: () => [...invitationKeys.all, 'nearbyRequests'] as const,
  forRequest: (requestId: string) => [...invitationKeys.all, 'forRequest', requestId] as const,
};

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
    onSuccess: () => {
      // Accepting also claims the blood request, so its detail and lists change too
      queryClient.invalidateQueries({ queryKey: invitationKeys.all });
      queryClient.invalidateQueries({ queryKey: chatKeys.all });
      queryClient.invalidateQueries({ queryKey: requestKeys.all });
      queryClient.invalidateQueries({ queryKey: activityKeys.all });
    },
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invitationKeys.all });
    },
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
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: invitationKeys.detail(variables.invitationId),
      });
    },
  });
}

/**
 * Hook to answer a donor's question.
 */
export function useAnswerQuestion() {
  return useMutation({
    mutationFn: ({
      questionId,
      answer,
    }: {
      questionId: string;
      answer: string;
    }) => invitationsApi.answerQuestion(questionId, answer),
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invitationKeys.all });
    },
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invitationKeys.all });
    },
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
