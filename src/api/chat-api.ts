import { z } from 'zod';

import { apiClient } from './client';
import { parsePayload, unwrapEnvelope } from './envelope';

/**
 * Chat API - Real server endpoints
 *
 * Endpoints:
 * - GET /api/chat - List conversations
 * - POST /api/chat/requests/:requestId - Open or get chat for a request
 * - GET /api/chat/:chatId/messages - Get messages (keyset pagination)
 * - POST /api/chat/:chatId/messages - Send a message
 * - POST /api/chat/:chatId/read - Mark messages as read
 * - POST /api/v1/chats/:chatId/share/hospital - Share the hospital as a message
 * - POST /api/v1/chats/:chatId/share/contact - Share the user's phone number; can't be undone
 */

/** Chat summary schema (matches ChatSummaryDto) */
const chatSummarySchema = z.object({
  chatId: z.string(),
  requestId: z.string(),
  counterpartId: z.string(),
  counterpartName: z.string(),
  lastMessagePreview: z.string().nullish(),
  lastMessageAtEpochMs: z.number().nullish(),
  unreadCount: z.number().default(0),
  status: z.string().default('OPEN'),
});

export type ChatSummary = z.infer<typeof chatSummarySchema>;

/** Chat message schema (matches ChatMessageDto) */
const chatMessageSchema = z.object({
  id: z.string(),
  chatId: z.string(),
  senderId: z.string(),
  body: z.string(),
  createdAtEpochMs: z.number(),
  readAtEpochMs: z.number().nullish(),
  messageType: z.string().default('TEXT'),
  metadata: z.record(z.string(), z.unknown()).nullish(),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;

/** Chat messages response schema (matches ChatMessagesResponse) */
const chatMessagesResponseSchema = z.object({
  messages: z.array(chatMessageSchema),
  nextCursorEpochMs: z.number().nullish(),
  hasMore: z.boolean().default(false),
});

export type ChatMessagesResponse = z.infer<typeof chatMessagesResponseSchema>;

/**
 * Get list of conversations for the current user.
 *
 * @returns List of chat summaries
 */
export async function getConversations(): Promise<ChatSummary[]> {
  const response = await apiClient.get('/api/chat');
  return parsePayload(unwrapEnvelope(response.data), z.array(chatSummarySchema));
}

/**
 * Open or get the private chat between the requester and one donor.
 *
 * @param requestId - Blood request ID
 * @param donorId - Which donor, when the requester opens it; ignored for donors
 * @returns Chat summary
 */
export async function openChat(requestId: string, donorId?: string): Promise<ChatSummary> {
  const response = await apiClient.post(`/api/chat/requests/${requestId}`, undefined, {
    params: { donorId },
  });
  return parsePayload(unwrapEnvelope(response.data), chatSummarySchema);
}

/**
 * Get messages for a conversation with keyset pagination.
 *
 * @param chatId - Chat ID
 * @param after - Cursor (epoch-millis) to fetch messages after
 * @param size - Number of messages to fetch (default 30)
 * @returns Chat messages response with pagination info
 */
export async function getMessages(
  chatId: string,
  after?: number,
  size?: number
): Promise<ChatMessagesResponse> {
  const params = new URLSearchParams();
  if (after !== undefined) params.append('after', after.toString());
  if (size !== undefined) params.append('size', size.toString());

  const url = `/api/chat/${chatId}/messages${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await apiClient.get(url);
  return parsePayload(unwrapEnvelope(response.data), chatMessagesResponseSchema);
}

/**
 * Send a text message in a conversation.
 *
 * @param chatId - Chat ID
 * @param body - Message text
 * @returns Created message
 */
export async function sendMessage(chatId: string, body: string): Promise<ChatMessage> {
  const response = await apiClient.post(`/api/chat/${chatId}/messages`, { body });
  return parsePayload(unwrapEnvelope(response.data), chatMessageSchema);
}

/**
 * Mark all messages in a conversation as read.
 *
 * @param chatId - Chat ID
 */
export async function markAsRead(chatId: string): Promise<void> {
  await apiClient.post(`/api/chat/${chatId}/read`);
}

/**
 * Get total unread message count across all conversations.
 *
 * @returns Total unread count
 */
export async function getUnreadCount(): Promise<number> {
  const conversations = await getConversations();
  return conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);
}

export type ShareHospitalInput = { name: string; notes?: string };

export async function shareHospital(chatId: string, hospital: ShareHospitalInput): Promise<ChatMessage> {
  const response = await apiClient.post(`/api/v1/chats/${chatId}/share/hospital`, hospital);
  return parsePayload(unwrapEnvelope(response.data), chatMessageSchema);
}

/** The server adds the number from the user's account. */
export async function shareContact(chatId: string): Promise<ChatMessage> {
  const response = await apiClient.post(`/api/v1/chats/${chatId}/share/contact`);
  return parsePayload(unwrapEnvelope(response.data), chatMessageSchema);
}

export const chatApi = {
  getConversations,
  openChat,
  getMessages,
  sendMessage,
  markAsRead,
  shareHospital,
  shareContact,
  getUnreadCount,
};
