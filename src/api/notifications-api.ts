import { z } from 'zod';

import { apiClient } from './client';
import { parsePayload, unwrapEnvelope } from './envelope';

/**
 * Notifications API
 *
 * Server endpoints (/api/notifications):
 * - GET / - Fetch paginated notification feed (keyset pagination)
 * - GET /unread-count - Get unread count for bell badge
 * - POST /:id/read - Mark single notification as read
 * - POST /read-all - Mark all notifications as read
 */

/** Notification types from server */
export type NotificationType =
  | 'OTP'
  | 'DONOR_ALERT'
  | 'DIGEST'
  | 'GENERAL'
  | 'CHAT_MESSAGE'
  | 'CHAT_OPENED'
  | 'REQUEST_ACCEPTED'
  | 'LOCATION_RECONFIRMATION'
  | 'DONATION_COMPLETED'
  | 'DONATION_APPROVED'
  | 'DONATION_DISPUTED'
  | 'URGENT_REQUEST_ALERT'
  | 'DOCUMENT_VERIFIED';

/** Notification schema matching server NotificationDto */
const notificationSchema = z.object({
  id: z.string().uuid(),
  type: z.string() as z.ZodType<NotificationType>,
  referenceId: z.string().uuid().nullish(),
  payload: z.record(z.string(), z.unknown()).default({}),
  createdAtEpochMs: z.number(),
  readAtEpochMs: z.number().nullish(),
});

export type Notification = z.infer<typeof notificationSchema>;

/** Unread count response */
const unreadCountSchema = z.object({
  unreadCount: z.number(),
});

export type UnreadCount = z.infer<typeof unreadCountSchema>;

/** Mark all read response */
const markAllReadResponseSchema = z.object({
  updatedCount: z.number(),
});

/**
 * Fetch paginated notification feed.
 *
 * Uses keyset pagination with `before` cursor (epoch milliseconds).
 *
 * @param before - Cursor for pagination (epoch-ms of oldest item from previous page)
 * @param size - Number of items to fetch (1-100, default 20)
 * @returns List of notifications (newest first)
 */
export async function getNotifications(
  before?: number,
  size: number = 20
): Promise<Notification[]> {
  const params = new URLSearchParams();
  if (before !== undefined) params.append('before', before.toString());
  if (size !== undefined) params.append('size', Math.min(size, 100).toString());

  const url = `/api/notifications${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await apiClient.get(url);
  return parsePayload(unwrapEnvelope(response.data), z.array(notificationSchema));
}

/**
 * Get unread notification count for bell badge.
 *
 * @returns Unread count
 */
export async function getUnreadCount(): Promise<number> {
  const response = await apiClient.get('/api/notifications/unread-count');
  const data = parsePayload(unwrapEnvelope(response.data), unreadCountSchema);
  return data.unreadCount;
}

/**
 * Mark a single notification as read.
 *
 * @param id - Notification ID (UUID)
 */
export async function markAsRead(id: string): Promise<void> {
  await apiClient.post(`/api/notifications/${id}/read`);
}

/**
 * Mark all notifications as read.
 *
 * @returns Number of notifications marked as read
 */
export async function markAllAsRead(): Promise<number> {
  const response = await apiClient.post('/api/notifications/read-all');
  const data = parsePayload(unwrapEnvelope(response.data), markAllReadResponseSchema);
  return data.updatedCount;
}

export const notificationsApi = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
};
