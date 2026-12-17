import { useQuery } from '@tanstack/react-query';

import { getRequestPlace } from '@/features/requests/request-details';
import { invitationsApi, type Invitation } from '@/api/invitations-api';
import { requestsApi, type BloodRequestView } from '@/api/requests-api';

/** Query keys for activity */
export const activityKeys = {
  all: ['activity'] as const,
  donor: () => [...activityKeys.all, 'donor'] as const,
  requester: () => [...activityKeys.all, 'requester'] as const,
};

/**
 * Activity item derived from blood requests
 */
export type ActivityItem = {
  id: string;
  bloodGroup: string;
  title: string;
  subtitle: string;
  status: string;
  statusColor: 'success' | 'warning' | 'info' | 'neutral';
  time: string;
  href: string;
  filterKey: 'Pending' | 'Accepted' | 'Verification' | 'Completed' | 'Closed';
};

/** Map request status to filter key */
function getFilterKey(status: BloodRequestView['status']): ActivityItem['filterKey'] {
  switch (status) {
    case 'PENDING':
      return 'Pending';
    case 'ACCEPTED':
      return 'Accepted';
    case 'PENDING_APPROVAL':
      return 'Verification';
    case 'FULFILLED':
      return 'Completed';
    case 'CANCELLED':
    case 'EXPIRED':
    case 'DISPUTED':
      return 'Closed';
    default:
      return 'Pending';
  }
}

/** Map request status to status color */
function getStatusColor(status: BloodRequestView['status']): ActivityItem['statusColor'] {
  switch (status) {
    case 'FULFILLED':
      return 'success';
    case 'PENDING':
    case 'PENDING_APPROVAL':
      return 'warning';
    case 'ACCEPTED':
      return 'info';
    case 'CANCELLED':
    case 'EXPIRED':
    case 'DISPUTED':
      return 'neutral';
    default:
      return 'neutral';
  }
}

/** Map request status to display text */
function getStatusText(status: BloodRequestView['status'], role: 'donor' | 'requester'): string {
  switch (status) {
    case 'PENDING':
      return role === 'donor' ? 'You accepted' : 'Searching for donors';
    case 'ACCEPTED':
      return role === 'donor' ? 'Donation scheduled' : 'Donor accepted';
    case 'PENDING_APPROVAL':
      return role === 'donor' ? 'Awaiting confirmation' : 'Confirm donation';
    case 'FULFILLED':
      return 'Verified completed';
    case 'CANCELLED':
      return 'Cancelled';
    case 'EXPIRED':
      return 'Expired';
    case 'DISPUTED':
      return 'Disputed';
    default:
      return status;
  }
}

/** Format relative time */
function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;

  return date.toLocaleDateString('en-US', { month: 'short' });
}

/** Convert invitation to activity item for donor view (pending invitations) */
function invitationToActivity(invitation: Invitation): ActivityItem {
  const locationStr = [invitation.city, invitation.district].filter(Boolean).join(' · ');
  const statusMap: Record<string, { status: string; color: ActivityItem['statusColor']; filter: ActivityItem['filterKey'] }> = {
    PENDING: { status: 'Awaiting your reply', color: 'warning', filter: 'Pending' },
    SENT: { status: 'Awaiting your reply', color: 'warning', filter: 'Pending' },
    SEEN: { status: 'Awaiting your reply', color: 'warning', filter: 'Pending' },
    QUESTION: { status: 'Question sent', color: 'info', filter: 'Pending' },
    ACCEPTED: { status: 'You accepted', color: 'success', filter: 'Accepted' },
    DECLINED: { status: 'Declined', color: 'neutral', filter: 'Closed' },
    WITHDRAWN: { status: 'Withdrawn by requester', color: 'neutral', filter: 'Closed' },
    EXPIRED: { status: 'Expired', color: 'neutral', filter: 'Closed' },
  };
  const mapped = statusMap[invitation.status] ?? { status: invitation.status, color: 'neutral' as const, filter: 'Pending' as const };

  return {
    id: invitation.id,
    bloodGroup: (invitation.bloodGroup ?? '').replace('_POSITIVE', '+').replace('_NEGATIVE', '−'),
    title: `${invitation.requesterName || 'Someone'} · ${invitation.hospitalName || locationStr}`,
    subtitle: invitation.status === 'PENDING' || invitation.status === 'SENT' || invitation.status === 'SEEN'
      ? `Incoming request · ${invitation.requiredQuantity || 1} unit${(invitation.requiredQuantity || 1) > 1 ? 's' : ''}`
      : invitation.status === 'ACCEPTED'
      ? 'Chat active'
      : `Invitation ${invitation.status.toLowerCase()}`,
    status: mapped.status,
    statusColor: mapped.color,
    time: formatRelativeTime(invitation.createdAt ?? ''),
    href: `/(activity)/incoming-request?id=${invitation.id}`,
    filterKey: mapped.filter,
  };
}

/** Convert blood request to activity item for donor view (accepted requests) */
function requestToDonorActivity(request: BloodRequestView): ActivityItem {
  const locationStr = [request.location.city, request.location.district].filter(Boolean).join(' · ');

  return {
    id: request.id,
    bloodGroup: request.bloodGroup.replace('_POSITIVE', '+').replace('_NEGATIVE', '−'),
    title: `${request.requester.name} · ${request.hospitalName || request.location.address || locationStr}`,
    subtitle: request.status === 'ACCEPTED'
      ? 'Chat active'
      : `Request ${request.status.toLowerCase().replace('_', ' ')}`,
    status: getStatusText(request.status, 'donor'),
    statusColor: getStatusColor(request.status),
    time: formatRelativeTime(request.requestTime),
    href: `/(requests)/${request.id}`,
    filterKey: getFilterKey(request.status),
  };
}

/** Convert blood request to activity item for requester view */
function requestToRequesterActivity(request: BloodRequestView): ActivityItem {
  const locationStr = getRequestPlace(request);

  return {
    id: request.id,
    bloodGroup: request.bloodGroup.replace('_POSITIVE', '+').replace('_NEGATIVE', '−'),
    title: `${request.requiredQuantity} ${request.requiredQuantity === 1 ? 'unit' : 'units'} · ${locationStr}`,
    subtitle: request.status === 'PENDING'
      ? 'Searching for donors'
      : request.status === 'ACCEPTED'
      ? 'Donor accepted'
      : `Status: ${request.status.toLowerCase().replace('_', ' ')}`,
    status: getStatusText(request.status, 'requester'),
    statusColor: getStatusColor(request.status),
    time: formatRelativeTime(request.requestTime),
    href: `/(requests)/${request.id}`,
    filterKey: getFilterKey(request.status),
  };
}

/**
 * Hook to fetch donor activity (invitations and accepted requests)
 */
export function useDonorActivity() {
  return useQuery({
    queryKey: activityKeys.donor(),
    queryFn: async () => {
      // Get incoming invitations (pending, question asked, etc.)
      const invitations = await invitationsApi.getIncomingInvitations();

      // Get accepted requests (ones the user has accepted as donor)
      const accepted = await requestsApi.listBloodRequests({ scope: 'ACCEPTED', size: 20 });

      const activities: ActivityItem[] = [
        ...invitations.map(invitationToActivity),
        ...accepted.data.map(requestToDonorActivity),
      ];

      // Deduplicate - if an invitation is ACCEPTED, the request might also show
      // Keep invitation entries, they have more context
      const seenRequestIds = new Set(invitations.map((inv) => inv.requestId));
      const dedupedActivities = activities.filter((a, i) => {
        // Keep invitation-based activities
        const isFromInvitation = i < invitations.length;
        if (isFromInvitation) return true;

        // For request-based activities, only keep if we don't have an invitation for it
        const requestId = a.id;
        return !seenRequestIds.has(requestId);
      });

      return dedupedActivities;
    },
    staleTime: 1000 * 30, // 30 seconds
  });
}

/**
 * Hook to fetch requester activity (user's own requests)
 */
export function useRequesterActivity() {
  return useQuery({
    queryKey: activityKeys.requester(),
    queryFn: async () => {
      const result = await requestsApi.listBloodRequests({ scope: 'MINE', size: 50 });
      return result.data.map(requestToRequesterActivity);
    },
    staleTime: 1000 * 30, // 30 seconds
  });
}
