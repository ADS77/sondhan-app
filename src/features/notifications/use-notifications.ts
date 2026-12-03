import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  notificationsApi,
  type Notification,
  type NotificationType,
} from '@/api/notifications-api';

/** Query keys for notifications */
export const notificationKeys = {
  all: ['notifications'] as const,
  lists: () => [...notificationKeys.all, 'list'] as const,
  list: (before?: number) => [...notificationKeys.lists(), before] as const,
  unreadCount: () => [...notificationKeys.all, 'unreadCount'] as const,
};

/**
 * Hook to fetch notification feed with keyset pagination.
 *
 * @param before - Cursor for pagination (epoch-ms of oldest item from previous page)
 * @param size - Number of items to fetch (default 20)
 * @param enablePolling - If true, poll for new notifications every 30s
 */
export function useNotifications(
  before?: number,
  size: number = 20,
  enablePolling = true
) {
  return useQuery({
    queryKey: notificationKeys.list(before),
    queryFn: () => notificationsApi.getNotifications(before, size),
    // Poll every 30 seconds for new notifications (only for first page)
    refetchInterval: enablePolling && before === undefined ? 30000 : false,
    // Refetch when app comes to foreground
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook to get unread notification count for bell badge.
 *
 * Polls every 30 seconds to keep the badge updated.
 */
export function useUnreadCount(enablePolling = true) {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: notificationsApi.getUnreadCount,
    // Poll every 30 seconds for unread count
    refetchInterval: enablePolling ? 30000 : false,
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook to mark a single notification as read.
 */
export function useMarkAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationsApi.markAsRead(id),
    onSuccess: () => {
      // Invalidate all notification queries
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
    },
  });
}

/**
 * Hook to mark all notifications as read.
 */
export function useMarkAllAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: notificationsApi.markAllAsRead,
    onSuccess: () => {
      // Invalidate all notification queries
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}

// Re-export types
export type { Notification, NotificationType };
