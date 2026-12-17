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
  | 'RATING_RECEIVED'        // The other person's rating may be seen now
  | 'POINTS_EARNED'
  | 'BADGE_EARNED'
  | 'URGENT_REQUEST_ALERT'
  | 'DOCUMENT_VERIFIED'
  // V1 Release - New notification types
  | 'INVITATION_RECEIVED'    // When donor receives an invitation
  | 'INVITATION_DECLINED'    // When donor declines (notify requester)
  | 'INVITATION_EXPIRED'     // When invitation expires
  | 'DONOR_QUESTION'         // Donor asked something before answering (to requester)
  | 'QUESTION_ANSWERED'      // Requester replied (to donor)
  | 'DONATION_SCHEDULED'     // When donation time is scheduled
  | 'DONATION_REMINDER'      // 24h before scheduled donation
  | 'REQUEST_EXPIRED'        // When blood request expires
  | 'REQUEST_CLOSED'         // Request a donor accepted was cancelled or expired
  | 'DONOR_WITHDREW'         // When donor withdraws acceptance
  | 'DISPUTE_RESOLVED';      // When admin resolves a dispute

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
 * The server returns `success: { message }` with no data payload (see
 * NotificationController#markAllRead), so the response must not be parsed as
 * `{ updatedCount }`. Doing so made every call fail schema validation and
 * left the "Mark all read" action silently doing nothing.
 */
export async function markAllAsRead(): Promise<void> {
  await apiClient.post('/api/notifications/read-all');
}

export const notificationsApi = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
};
