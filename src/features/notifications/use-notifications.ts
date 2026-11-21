import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  deleteNotification,
  getNotificationById,
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '@/api/notifications-api';

/** Query keys for notifications */
export const notificationKeys = {
  all: ['notifications'] as const,
  lists: () => [...notificationKeys.all, 'list'] as const,
  list: (unreadOnly: boolean) => [...notificationKeys.lists(), unreadOnly] as const,
  details: () => [...notificationKeys.all, 'detail'] as const,
  detail: (id: string) => [...notificationKeys.details(), id] as const,
  unreadCount: () => [...notificationKeys.all, 'unreadCount'] as const,
};

/**
 * Hook to fetch all notifications with optional filtering
 *
 * @param unreadOnly - If true, only fetch unread notifications
 * @param enablePolling - If true, poll for new notifications every 30s
 */
export function useNotifications(unreadOnly = false, enablePolling = true) {
  return useQuery({
    queryKey: notificationKeys.list(unreadOnly),
    queryFn: () => getNotifications(unreadOnly),
    // Poll every 30 seconds for new notifications
    refetchInterval: enablePolling ? 30000 : false,
    // Refetch when app comes to foreground
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook to fetch a single notification by ID
 *
 * @param id - Notification ID
 */
export function useNotification(id: string) {
  return useQuery({
    queryKey: notificationKeys.detail(id),
    queryFn: () => getNotificationById(id),
    enabled: !!id,
  });
}

/**
 * Hook to get unread notification count
 *
 * Polls every 30 seconds to keep the badge updated
 */
export function useUnreadNotificationCount(enablePolling = true) {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: getUnreadNotificationCount,
    // Poll every 30 seconds for unread count
    refetchInterval: enablePolling ? 30000 : false,
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook to mark a notification as read
 */
export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => markNotificationAsRead(id),
    onSuccess: (data) => {
      // Invalidate the specific notification and all lists
      queryClient.invalidateQueries({ queryKey: notificationKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
    },
  });
}

/**
 * Hook to mark all notifications as read
 */
export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: () => {
      // Invalidate all notification queries
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}

/**
 * Hook to delete a notification
 */
export function useDeleteNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteNotification(id),
    onSuccess: () => {
      // Invalidate all notification lists
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() });
    },
  });
}
