import { z } from 'zod';

import { apiClient } from './client';
import { parsePayload, unwrapEnvelope } from './envelope';

/**
 * Blocking and reporting people
 *
 * - GET /api/user/me/blocks - People the user blocked
 * - POST /api/user/block/:userId - Block; neither person can reach the other
 * - DELETE /api/user/block/:userId - Unblock
 * - POST /api/v1/chats/:chatId/report - Report the other person in a chat
 * - POST /api/v1/reports - Report a user outside a chat
 */

/** Matches the backend BlockedUserDto. */
const blockedUserSchema = z.object({
  userId: z.string(),
  username: z.string(),
  blockedAt: z.string().nullish(),
});

export type BlockedUser = z.infer<typeof blockedUserSchema>;

/** Reasons both report endpoints accept. */
export type ReportReason =
  | 'SPAM'
  | 'HARASSMENT'
  | 'FAKE_REQUEST'
  | 'INAPPROPRIATE_CONTENT'
  | 'SCAM'
  | 'OTHER';

export type ReportInput = {
  userId: string;
  reason: ReportReason;
  /** Set when the report is about a conversation. */
  chatId?: string;
};

export async function getBlockedUsers(): Promise<BlockedUser[]> {
  const response = await apiClient.get('/api/user/me/blocks');
  return parsePayload(unwrapEnvelope(response.data), z.array(blockedUserSchema));
}

export async function blockUser(userId: string): Promise<void> {
  await apiClient.post(`/api/user/block/${userId}`);
}

export async function unblockUser(userId: string): Promise<void> {
  await apiClient.delete(`/api/user/block/${userId}`);
}

export async function reportUser({ userId, reason, chatId }: ReportInput): Promise<void> {
  if (chatId) {
    await apiClient.post(`/api/v1/chats/${chatId}/report`, { reason });
    return;
  }
  await apiClient.post('/api/v1/reports', {
    reportedEntityType: 'USER',
    reportedEntityId: userId,
    reportedUserId: userId,
    category: reason,
  });
}

export const safetyApi = { getBlockedUsers, blockUser, unblockUser, reportUser };
