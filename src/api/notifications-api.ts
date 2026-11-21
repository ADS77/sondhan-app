import {
  type Notification,
  notificationListResponseSchema,
  type NotificationListResponse,
  notificationSchema,
} from './schemas';

// Mock data
import mockNotifications from './mock-data/notifications.json';

/**
 * Fetch all notifications for the current user
 *
 * @param unreadOnly - If true, only return unread notifications
 * @returns List of notifications with counts
 */
export async function getNotifications(unreadOnly = false): Promise<NotificationListResponse> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Parse and validate mock data
  const notifications = mockNotifications.map((item) => notificationSchema.parse(item));

  // Filter if unreadOnly
  const filteredNotifications = unreadOnly
    ? notifications.filter((n) => !n.isRead)
    : notifications;

  // Calculate counts
  const totalCount = notifications.length;
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const response: NotificationListResponse = {
    notifications: filteredNotifications,
    totalCount,
    unreadCount,
  };

  return notificationListResponseSchema.parse(response);
}

/**
 * Fetch a single notification by ID
 *
 * @param id - Notification ID
 * @returns Notification details
 */
export async function getNotificationById(id: string): Promise<Notification> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const notification = mockNotifications.find((n) => n.id === id);

  if (!notification) {
    throw new Error(`Notification with id ${id} not found`);
  }

  return notificationSchema.parse(notification);
}

/**
 * Mark a notification as read
 *
 * @param id - Notification ID
 * @returns Updated notification
 */
export async function markNotificationAsRead(id: string): Promise<Notification> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const notification = mockNotifications.find((n) => n.id === id);

  if (!notification) {
    throw new Error(`Notification with id ${id} not found`);
  }

  // In mock, we just return it as read
  const updated = { ...notification, isRead: true };

  return notificationSchema.parse(updated);
}

/**
 * Mark all notifications as read
 *
 * @returns Success status
 */
export async function markAllNotificationsAsRead(): Promise<{ success: boolean }> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  // In mock, just return success
  return { success: true };
}

/**
 * Delete a notification
 *
 * @param id - Notification ID
 * @returns Success status
 */
export async function deleteNotification(id: string): Promise<{ success: boolean }> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const notification = mockNotifications.find((n) => n.id === id);

  if (!notification) {
    throw new Error(`Notification with id ${id} not found`);
  }

  // In mock, just return success
  return { success: true };
}

/**
 * Get unread notification count
 *
 * @returns Unread count
 */
export async function getUnreadNotificationCount(): Promise<number> {
  await new Promise((resolve) => setTimeout(resolve, 200));

  const unreadCount = mockNotifications.filter((n) => !n.isRead).length;

  return unreadCount;
}
