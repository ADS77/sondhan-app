import {
  type ChatMessage,
  chatMessageSchema,
  type Conversation,
  conversationListResponseSchema,
  type ConversationListResponse,
  conversationSchema,
  type SendMessageRequest,
} from './schemas';

// Mock data
import mockConversations from './mock-data/conversations.json';
import mockMessagesData from './mock-data/messages.json';

// Type the messages data properly
const mockMessages = mockMessagesData as Record<string, Array<Record<string, unknown>>>;

/**
 * Fetch all conversations for the current user
 *
 * @returns List of conversations with unread counts
 */
export async function getConversations(): Promise<ConversationListResponse> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Parse and validate mock data
  const conversations = mockConversations.map((item) => conversationSchema.parse(item));

  // Sort by last message timestamp (most recent first)
  const sorted = conversations.sort((a, b) => {
    return new Date(b.lastMessage.timestamp).getTime() - new Date(a.lastMessage.timestamp).getTime();
  });

  // Calculate total unread count
  const totalUnreadCount = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);

  const response: ConversationListResponse = {
    conversations: sorted,
    totalCount: conversations.length,
    totalUnreadCount,
  };

  return conversationListResponseSchema.parse(response);
}

/**
 * Fetch a single conversation by ID
 *
 * @param chatId - Conversation ID
 * @returns Conversation details
 */
export async function getConversation(chatId: string): Promise<Conversation> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const conversation = mockConversations.find((c) => c.id === chatId);

  if (!conversation) {
    throw new Error(`Conversation with id ${chatId} not found`);
  }

  return conversationSchema.parse(conversation);
}

/**
 * Fetch messages for a conversation
 *
 * @param chatId - Conversation ID
 * @returns List of messages
 */
export async function getChatMessages(chatId: string): Promise<ChatMessage[]> {
  await new Promise((resolve) => setTimeout(resolve, 400));

  const messages = mockMessages[chatId];

  if (!messages) {
    // Return empty array if no messages found
    return [];
  }

  // Parse and validate messages
  const parsedMessages = messages.map((msg) => chatMessageSchema.parse(msg));

  // Sort by timestamp (oldest first for chat display)
  return parsedMessages.sort((a, b) => {
    return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
  });
}

/**
 * Send a message in a conversation
 *
 * @param request - Message data
 * @returns Newly created message
 */
export async function sendMessage(request: SendMessageRequest): Promise<ChatMessage> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Create a new message (mock)
  const newMessage: ChatMessage = {
    id: `msg-${Date.now()}`,
    chatId: request.chat_id,
    senderId: 'user-001', // Current user
    text: request.text,
    timestamp: new Date().toISOString(),
    isRead: true, // Sender's message is always read
  };

  return chatMessageSchema.parse(newMessage);
}

/**
 * Mark messages in a conversation as read
 *
 * @param chatId - Conversation ID
 * @returns Success status
 */
export async function markMessagesAsRead(chatId: string): Promise<{ success: boolean }> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  // In mock, just return success
  return { success: true };
}

/**
 * Get total unread message count across all conversations
 *
 * @returns Unread count
 */
export async function getUnreadMessageCount(): Promise<number> {
  await new Promise((resolve) => setTimeout(resolve, 200));

  const totalUnread = mockConversations.reduce((sum, conv) => sum + conv.unreadCount, 0);

  return totalUnread;
}

/**
 * Create a new conversation (or get existing one)
 *
 * @param participantId - ID of the other participant
 * @returns Conversation
 */
export async function createConversation(participantId: string): Promise<Conversation> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Check if conversation already exists
  const existing = mockConversations.find((c) => c.participantId === participantId);

  if (existing) {
    return conversationSchema.parse(existing);
  }

  // Create new conversation (mock)
  const newConversation: Conversation = {
    id: `chat-${Date.now()}`,
    participantId,
    participantName: 'New User',
    participantBloodGroup: null,
    participantImageUrl: null,
    participantIsVerified: false,
    lastMessage: {
      text: 'Start a conversation',
      senderId: 'user-001',
      timestamp: new Date().toISOString(),
      isRead: true,
    },
    unreadCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return conversationSchema.parse(newConversation);
}
