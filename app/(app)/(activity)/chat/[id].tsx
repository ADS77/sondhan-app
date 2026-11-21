import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';

import {
  AppText,
  Avatar,
  BloodGroupBadge,
  ChatBubble,
  ErrorState,
  LoadingState,
  MessageInput,
  ScreenContainer,
} from '@/components/ui';
import {
  useChatMessages,
  useConversation,
  useMarkMessagesAsRead,
  useSendMessage,
} from '@/features/chat/use-chat';
import { useSessionStore } from '@/stores/session-store';
import { colors, spacing } from '@/theme';

/**
 * Chat Screen
 *
 * Individual conversation view with:
 * - Participant header with avatar and blood group
 * - Message list with chat bubbles
 * - Message input for sending new messages
 * - Auto-polling every 5s for new messages
 * - Optimistic updates when sending
 * - Auto-scroll to bottom on new messages
 *
 * Route: /(activity)/chat/[id]
 */
export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = useSessionStore((state) => state.profile);
  const currentUserId = profile?.id ?? 'user-001';

  const flatListRef = useRef<FlatList>(null);

  const { data: conversation, isLoading: isLoadingConversation } = useConversation(id ?? '');
  const {
    data: messages = [],
    isLoading: isLoadingMessages,
    error,
    refetch,
  } = useChatMessages(id ?? '', true);

  const { mutate: sendMessage, isPending: isSending } = useSendMessage();
  const { mutate: markAsRead } = useMarkMessagesAsRead();

  // Mark messages as read when opening conversation
  useEffect(() => {
    if (id && conversation?.unreadCount && conversation.unreadCount > 0) {
      markAsRead(id);
    }
  }, [id, conversation?.unreadCount, markAsRead]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  const handleSendMessage = (text: string) => {
    if (!id || isSending) return;

    sendMessage({
      chat_id: id,
      text,
    });
  };

  if (isLoadingConversation || isLoadingMessages) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading conversation..." />
      </ScreenContainer>
    );
  }

  if (error || !conversation) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Conversation not found"
          description="Could not load this conversation. Please try again."
          onRetry={() => void refetch()}
        />
      </ScreenContainer>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScreenContainer>
        <View style={styles.container}>
          {/* Header with participant info */}
          <View style={styles.header}>
            <Pressable
              onPress={() => router.back()}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <AppText variant="body" color="textSecondary">
                ← Back
              </AppText>
            </Pressable>

            <View style={styles.participantInfo}>
              <Avatar
                name={conversation.participantName}
                imageUrl={conversation.participantImageUrl ?? undefined}
                verified={conversation.participantIsVerified}
                size="default"
              />
              <View style={styles.participantDetails}>
                <AppText variant="h3">{conversation.participantName}</AppText>
                {conversation.participantBloodGroup && (
                  <BloodGroupBadge bloodGroup={conversation.participantBloodGroup} size="sm" />
                )}
              </View>
            </View>
          </View>

          {/* Messages List */}
          {messages.length === 0 ? (
            <View style={styles.emptyMessages}>
              <AppText variant="body" color="textSecondary" style={styles.emptyText}>
                No messages yet. Start the conversation!
              </AppText>
            </View>
          ) : (
            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <ChatBubble
                  text={item.text}
                  isSent={item.senderId === currentUserId}
                  timestamp={item.timestamp}
                  isRead={item.isRead}
                />
              )}
              contentContainerStyle={styles.messagesList}
              showsVerticalScrollIndicator={false}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
            />
          )}

          {/* Message Input */}
          <MessageInput onSend={handleSendMessage} disabled={isSending} />
        </View>
      </ScreenContainer>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  backButton: {
    padding: spacing.xs,
    marginLeft: -spacing.xs,
  },
  participantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  participantDetails: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyMessages: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxl,
  },
  emptyText: {
    textAlign: 'center',
  },
  messagesList: {
    paddingVertical: spacing.base,
    flexGrow: 1,
  },
});
