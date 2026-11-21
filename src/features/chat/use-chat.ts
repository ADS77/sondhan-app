import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createConversation,
  getConversation,
  getConversations,
  getChatMessages,
  getUnreadMessageCount,
  markMessagesAsRead,
  sendMessage,
} from '@/api/chat-api';
import type { SendMessageRequest } from '@/api/schemas';

/** Query keys for chat */
export const chatKeys = {
  all: ['chat'] as const,
  conversations: () => [...chatKeys.all, 'conversations'] as const,
  conversation: (chatId: string) => [...chatKeys.all, 'conversation', chatId] as const,
  messages: (chatId: string) => [...chatKeys.all, 'messages', chatId] as const,
  unreadCount: () => [...chatKeys.all, 'unreadCount'] as const,
};

/**
 * Hook to fetch all conversations with polling
 *
 * @param enablePolling - If true, poll for new messages every 5s
 */
export function useConversations(enablePolling = true) {
  return useQuery({
    queryKey: chatKeys.conversations(),
    queryFn: getConversations,
    // Poll every 5 seconds for new messages when in conversation list
    refetchInterval: enablePolling ? 5000 : false,
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook to fetch a single conversation
 *
 * @param chatId - Conversation ID
 */
export function useConversation(chatId: string) {
  return useQuery({
    queryKey: chatKeys.conversation(chatId),
    queryFn: () => getConversation(chatId),
    enabled: !!chatId,
  });
}

/**
 * Hook to fetch messages for a conversation with polling
 *
 * @param chatId - Conversation ID
 * @param enablePolling - If true, poll for new messages every 5s
 */
export function useChatMessages(chatId: string, enablePolling = true) {
  return useQuery({
    queryKey: chatKeys.messages(chatId),
    queryFn: () => getChatMessages(chatId),
    enabled: !!chatId,
    // Poll every 5 seconds for new messages when in a conversation
    refetchInterval: enablePolling ? 5000 : false,
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook to get total unread message count
 *
 * Polls every 30 seconds to keep the badge updated
 */
export function useUnreadMessageCount(enablePolling = true) {
  return useQuery({
    queryKey: chatKeys.unreadCount(),
    queryFn: getUnreadMessageCount,
    refetchInterval: enablePolling ? 30000 : false,
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook to send a message in a conversation
 */
export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: SendMessageRequest) => sendMessage(request),
    onSuccess: (data) => {
      // Invalidate messages for this conversation
      queryClient.invalidateQueries({ queryKey: chatKeys.messages(data.chatId) });
      // Invalidate conversations list (to update last message)
      queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
    },
  });
}

/**
 * Hook to mark messages as read
 */
export function useMarkMessagesAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (chatId: string) => markMessagesAsRead(chatId),
    onSuccess: (_, chatId) => {
      // Invalidate the conversation and conversations list
      queryClient.invalidateQueries({ queryKey: chatKeys.conversation(chatId) });
      queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
      queryClient.invalidateQueries({ queryKey: chatKeys.unreadCount() });
    },
  });
}

/**
 * Hook to create a new conversation
 */
export function useCreateConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (participantId: string) => createConversation(participantId),
    onSuccess: () => {
      // Invalidate conversations list
      queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
    },
  });
}
