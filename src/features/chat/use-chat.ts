import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  chatApi,
  type ChatMessage,
  type ChatMessagesResponse,
  type ChatSummary,
  type ShareHospitalInput,
} from '@/api/chat-api';
import { getChatPollInterval } from './chat-polling';

/** Query keys for chat */
export const chatKeys = {
  all: ['chat'] as const,
  conversations: () => [...chatKeys.all, 'conversations'] as const,
  messages: (chatId: string) => [...chatKeys.all, 'messages', chatId] as const,
  unreadCount: () => [...chatKeys.all, 'unreadCount'] as const,
};

/**
 * Hook to fetch all conversations with polling.
 *
 * @param enablePolling - Poll every 5s; pass whether the screen is focused
 */
export function useConversations(enablePolling = true) {
  return useQuery({
    queryKey: chatKeys.conversations(),
    queryFn: chatApi.getConversations,
    refetchInterval: (query) => getChatPollInterval(query.state, enablePolling),
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook to fetch messages for a conversation with polling.
 *
 * @param chatId - Chat ID
 * @param enabled - Whether the query is enabled (default: true if chatId is truthy)
 * @param enablePolling - Poll every 5s; pass whether the screen is focused
 */
export function useChatMessages(chatId: string, enabled = true, enablePolling = true) {
  return useQuery({
    queryKey: chatKeys.messages(chatId),
    queryFn: () => chatApi.getMessages(chatId),
    enabled: !!chatId && enabled,
    refetchInterval: (query) => getChatPollInterval(query.state, enablePolling),
    refetchOnWindowFocus: true,
    select: (data: ChatMessagesResponse) => data.messages,
  });
}

/**
 * Hook to get total unread message count.
 * Polls every 30 seconds to keep the badge updated.
 */
export function useUnreadMessageCount(enablePolling = true) {
  return useQuery({
    queryKey: chatKeys.unreadCount(),
    queryFn: chatApi.getUnreadCount,
    refetchInterval: enablePolling ? 30000 : false,
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook to send a message in a conversation.
 */
export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ chatId, body }: { chatId: string; body: string }) =>
      chatApi.sendMessage(chatId, body),
    onSuccess: (data: ChatMessage) => {
      // Invalidate messages for this conversation
      queryClient.invalidateQueries({ queryKey: chatKeys.messages(data.chatId) });
      // Invalidate conversations list (to update last message)
      queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
    },
    // The chat may have been closed meanwhile; the list carries its status
    onError: () => queryClient.invalidateQueries({ queryKey: chatKeys.conversations() }),
  });
}

function useShareInChat<TInput>(mutationFn: (input: TInput) => Promise<ChatMessage>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (message) => {
      void queryClient.invalidateQueries({ queryKey: chatKeys.messages(message.chatId) });
      void queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
    },
  });
}

export function useShareHospital() {
  return useShareInChat(({ chatId, hospital }: { chatId: string; hospital: ShareHospitalInput }) =>
    chatApi.shareHospital(chatId, hospital)
  );
}

export function useShareContact() {
  return useShareInChat(chatApi.shareContact);
}

/**
 * Hook to mark messages as read.
 */
export function useMarkAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (chatId: string) => chatApi.markAsRead(chatId),
    onSuccess: (_, chatId) => {
      // Invalidate messages and conversations
      queryClient.invalidateQueries({ queryKey: chatKeys.messages(chatId) });
      queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
      queryClient.invalidateQueries({ queryKey: chatKeys.unreadCount() });
    },
  });
}

/**
 * Hook to open a chat for a blood request.
 */
export function useOpenChat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ requestId, donorId }: { requestId: string; donorId?: string }) =>
      chatApi.openChat(requestId, donorId),
    onSuccess: () => {
      // Invalidate conversations list
      queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
    },
  });
}

// Re-export types for convenience
export type { ChatSummary, ChatMessage, ChatMessagesResponse };
