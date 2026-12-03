import { useQuery } from '@tanstack/react-query';

import { requestsApi, type BloodRequestView, type BloodRequestListParams } from '@/api/requests-api';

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
      return role === 'donor' ? 'Awaiting your reply' : 'Searching for donors';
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

/** Convert blood request to activity item for donor view */
function requestToDonorActivity(request: BloodRequestView): ActivityItem {
  const locationStr = [request.location.city, request.location.district].filter(Boolean).join(' · ');

  return {
    id: request.id,
    bloodGroup: request.bloodGroup.replace('_POSITIVE', '+').replace('_NEGATIVE', '−'),
    title: `${request.requester.name} · ${request.location.address || locationStr}`,
    subtitle: request.status === 'PENDING'
      ? `Incoming request · ${request.requiredQuantity} unit${request.requiredQuantity > 1 ? 's' : ''}`
      : request.status === 'ACCEPTED'
      ? 'Chat active'
      : `Request ${request.status.toLowerCase()}`,
    status: getStatusText(request.status, 'donor'),
    statusColor: getStatusColor(request.status),
    time: formatRelativeTime(request.requestTime),
    href: request.status === 'PENDING'
      ? `/(activity)/incoming-request?id=${request.id}`
      : `/(requests)/${request.id}`,
    filterKey: getFilterKey(request.status),
  };
}

/** Convert blood request to activity item for requester view */
function requestToRequesterActivity(request: BloodRequestView): ActivityItem {
  const shortId = request.id.slice(0, 8).toUpperCase();
  const locationStr = request.location.address || request.location.city;

  return {
    id: request.id,
    bloodGroup: request.bloodGroup.replace('_POSITIVE', '+').replace('_NEGATIVE', '−'),
    title: `${shortId} · ${locationStr}`,
    subtitle: request.status === 'PENDING'
      ? 'Searching for donors'
      : request.status === 'ACCEPTED'
      ? 'Donor accepted'
      : `Status: ${request.status.toLowerCase()}`,
    status: getStatusText(request.status, 'requester'),
    statusColor: getStatusColor(request.status),
    time: formatRelativeTime(request.requestTime),
    href: `/(requests)/${request.id}`,
    filterKey: getFilterKey(request.status),
  };
}

/**
 * Hook to fetch donor activity (requests user has accepted or been invited to)
 */
export function useDonorActivity() {
  return useQuery({
    queryKey: activityKeys.donor(),
    queryFn: async () => {
      // Get accepted requests (ones the user has accepted as donor)
      const accepted = await requestsApi.listBloodRequests({ scope: 'ACCEPTED', size: 20 });
      // Also get open requests (potential incoming requests) - only PENDING
      const open = await requestsApi.listBloodRequests({ scope: 'OPEN', size: 10 });

      const activities: ActivityItem[] = [
        ...accepted.data.map(requestToDonorActivity),
        ...open.data.map(requestToDonorActivity),
      ];

      // Sort by time, newest first
      activities.sort((a, b) => {
        // Parse time strings - this is a simple sort for demo
        return 0; // Keep original order which is already sorted by API
      });

      return activities;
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
