import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { toApiError } from '@/api/errors';
import {
  AppText,
  ErrorState,
  FormError,
  LoadingState,
  ScreenContainer,
  SecondaryButton,
} from '@/components/ui';
import {
  useChatMessages,
  useConversations,
  useSendMessage,
  useMarkAsRead,
  useOpenChat,
} from '@/features/chat/use-chat';
import { isChatClosed } from '@/features/chat/request-chats';
import { getMessageDetails, getSharedPhone } from '@/features/chat/share-options';
import { ShareSheet } from '@/features/chat/share-sheet';
import { ReportBlockSheet } from '@/features/safety/report-block-sheet';
import { isBlockedByMe } from '@/features/safety/safety-rules';
import { useBlockedUsers, useUnblockUser } from '@/features/safety/use-safety';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

/**
 * 21 Chat Screen
 * Design reference: Chat.dc.html
 *
 * Private chat interface between donor and requester.
 *
 * The `id` param is a requestId, with `donorId` when the requester picks one of
 * several donors: we open the chat first, then use the returned chatId.
 * With `by=chat` the `id` is the chatId itself. Build links with request-chats.
 */

const QUICK_REPLIES = [
  'Are you available to donate today?',
  'Here is the hospital location.',
  'I have arrived at the hospital.',
  'Thank you for helping.',
];

/** Get initials from name */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/** Format epoch-ms to time string */
function formatTime(epochMs: number): string {
  return new Date(epochMs).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id, donorId, by } = useLocalSearchParams<{ id: string; donorId?: string; by?: string }>();
  const isChatId = by === 'chat';
  const isFocused = useIsFocused();
  const [inputText, setInputText] = useState('');
  const [openSheet, setOpenSheet] = useState<'share' | 'safety' | null>(null);
  const flatListRef = useRef<FlatList>(null);

  const profile = useSessionStore((s) => s.profile);
  const userId = profile?.id;

  const openChatMutation = useOpenChat();
  const { data: conversations } = useConversations(false);
  const chat = isChatId ? conversations?.find((c) => c.chatId === id) : openChatMutation.data;
  const chatId = isChatId ? id : chat?.chatId;
  const requestId = isChatId ? chat?.requestId : id;
  const isClosed = isChatClosed(chat, conversations);

  const { data: blockedUsers } = useBlockedUsers();
  const unblockMutation = useUnblockUser();
  const counterpartId = chat?.counterpartId;
  const isBlocked = isBlockedByMe(blockedUsers, counterpartId);

  // Open chat on mount. Only while idle: a failure must wait for the user's retry, not loop.
  useEffect(() => {
    if (id && !isChatId && openChatMutation.isIdle) {
      openChatMutation.mutate({ requestId: id, donorId });
    }
  }, [id, donorId, isChatId, openChatMutation]);

  // Fetch messages once we have chatId
  const {
    data: loadedMessages,
    isLoading: isLoadingMessages,
    error: messagesError,
    refetch,
  } = useChatMessages(chatId || '', !!chatId, isFocused);
  const messages = loadedMessages ?? [];
  const sendMutation = useSendMessage();
  const markAsReadMutation = useMarkAsRead();

  // Mark messages as read when chat is opened
  useEffect(() => {
    if (chatId) {
      markAsReadMutation.mutate(chatId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatId]);

  // Combined loading state
  const isLoading = (!chatId && !openChatMutation.isError) || isLoadingMessages;
  const error = openChatMutation.error || (loadedMessages ? null : messagesError); // a failed refresh keeps the messages on screen

  const handleRetry = () => {
    if (chatId) {
      void refetch();
      return;
    }
    openChatMutation.reset(); // back to idle, so the effect opens the chat again
  };

  const handleQuickReply = (text: string) => {
    if (!chatId) return;
    sendMutation.mutate({ chatId, body: text });
  };

  const handleSend = () => {
    const body = inputText.trim();
    if (!body || !chatId) return;
    // Keep the text until it is sent, and keep anything typed in the meantime
    sendMutation.mutate(
      { chatId, body },
      { onSuccess: () => setInputText((current) => (current.trim() === body ? '' : current)) }
    );
  };

  const participantName = chat?.counterpartName || 'Chat';
  const initials = getInitials(participantName);

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading messages..." />
      </ScreenContainer>
    );
  }

  if (error) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Failed to load messages"
          description={toApiError(error).message}
          onRetry={handleRetry}
        />
      </ScreenContainer>
    );
  }

  // Sort messages by timestamp (oldest first for display)
  const sortedMessages = [...messages].sort(
    (a, b) => a.createdAtEpochMs - b.createdAtEpochMs
  );

  return (
    <View style={styles.container}>
      {/* Header section */}
      <View style={styles.headerSection}>
        {/* Top bar */}
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button">
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
              <Path d="m15 18-6-6 6-6" />
            </Svg>
          </Pressable>

          {/* Avatar */}
          <View style={styles.avatarContainer}>
            <View style={styles.avatarSmall}>
              <AppText style={styles.avatarSmallText}>{initials}</AppText>
            </View>
          </View>

          {/* Name and status */}
          <View style={styles.headerInfo}>
            <AppText style={styles.headerName}>{participantName}</AppText>
            <AppText style={styles.headerStatus}>{messages.length} messages</AppText>
          </View>

          {/* Menu button */}
          <Pressable
            style={styles.menuButton}
            onPress={() => setOpenSheet('safety')}
            disabled={!counterpartId}
            accessibilityRole="button"
            accessibilityLabel="Report or block"
          >
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={2}>
              <Circle cx="12" cy="5" r="1" />
              <Circle cx="12" cy="12" r="1" />
              <Circle cx="12" cy="19" r="1" />
            </Svg>
          </Pressable>
        </View>

      </View>

      {/* Messages area */}
      <FlatList
        ref={flatListRef}
        data={sortedMessages}
        keyExtractor={(item) => item.id}
        style={styles.messagesArea}
        contentContainerStyle={styles.messagesContent}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        renderItem={({ item: message }) => {
          const isOutgoing = message.senderId === userId;
          const sharedPhone = isOutgoing ? null : getSharedPhone(message);
          const textStyle = [styles.bubbleText, isOutgoing ? styles.bubbleTextOut : styles.bubbleTextIn];
          return (
            <View
              style={[styles.bubble, isOutgoing ? styles.bubbleOut : styles.bubbleIn]}
            >
              <AppText style={textStyle}>{message.body}</AppText>
              {getMessageDetails(message).map((line) => (
                <AppText key={line} style={textStyle}>
                  {line}
                </AppText>
              ))}
              {sharedPhone && (
                <SecondaryButton
                  label="Call"
                  onPress={() => void Linking.openURL(`tel:${sharedPhone}`).catch(() => undefined)}
                />
              )}
              <AppText style={[styles.messageTime, isOutgoing && styles.messageTimeOut]}>
                {formatTime(message.createdAtEpochMs)}
              </AppText>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyMessages}>
            <AppText style={styles.emptyMessagesText}>
              {isClosed ? 'No messages.' : 'No messages yet. Send a message to start the conversation.'}
            </AppText>
          </View>
        }
      />

      {/* Input area */}
      {isClosed ? (
        <View style={styles.inputArea}>
          <AppText style={styles.closedText}>This chat is closed. You can still read the messages.</AppText>
        </View>
      ) : isBlocked && counterpartId ? (
        <View style={styles.inputArea}>
          <AppText style={styles.closedText}>You blocked {participantName}.</AppText>
          {unblockMutation.error && <FormError message={toApiError(unblockMutation.error).message} />}
          <SecondaryButton
            label="Unblock"
            onPress={() => unblockMutation.mutate(counterpartId)}
            loading={unblockMutation.isPending}
          />
        </View>
      ) : (
        <View style={styles.inputArea}>
          {/* Quick replies */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickRepliesScroll}>
            <View style={styles.quickReplies}>
              {QUICK_REPLIES.map((text, index) => (
                <Pressable
                  key={index}
                  style={styles.quickReplyPill}
                  onPress={() => handleQuickReply(text)}
                  accessibilityRole="button"
                >
                  <AppText style={styles.quickReplyText}>{text}</AppText>
                </Pressable>
              ))}
            </View>
          </ScrollView>

          {sendMutation.error && <FormError message={toApiError(sendMutation.error).message} />}

          {/* Input row */}
          <View style={styles.inputRow}>
            <Pressable
              style={styles.plusButton}
              disabled={!requestId}
              onPress={() => setOpenSheet('share')}
              accessibilityRole="button"
              accessibilityLabel="Share hospital, phone number or mark complete"
            >
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                <Path d="M12 5v14M5 12h14" />
              </Svg>
            </Pressable>
            <TextInput
              style={styles.input}
              placeholder="Message…"
              placeholderTextColor="#64748B"
              value={inputText}
              onChangeText={setInputText}
            />
            <Pressable
              style={[styles.sendButton, sendMutation.isPending && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={sendMutation.isPending || !inputText.trim()}
              accessibilityRole="button"
              accessibilityLabel="Send"
            >
              {sendMutation.isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
                  <Path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />
                </Svg>
              )}
            </Pressable>
          </View>
        </View>
      )}

      {chatId && requestId && (
        <ShareSheet
          visible={openSheet === 'share'}
          onClose={() => setOpenSheet(null)}
          chatId={chatId}
          requestId={requestId}
          counterpartName={participantName}
        />
      )}
      {counterpartId && (
        <ReportBlockSheet
          visible={openSheet === 'safety'}
          onClose={() => setOpenSheet(null)}
          userId={counterpartId}
          userName={participantName}
          chatId={chatId}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerSection: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 6,
    gap: 8,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarSmall: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSmallText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    color: colors.surface,
  },
  onlineIndicatorSmall: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#2E9D65',
    borderWidth: 2,
    borderColor: '#fff',
  },
  headerInfo: {
    flex: 1,
    gap: 2,
  },
  headerName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  headerStatus: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  menuButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  requestRefCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    gap: 10,
  },
  bloodGroupBadgeSmall: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.primary,
    minWidth: 42,
    alignItems: 'center',
  },
  bloodGroupBadgeSmallText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    color: colors.surface,
  },
  requestRefContent: {
    flex: 1,
    gap: 2,
  },
  requestRefTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.navy,
  },
  requestRefSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  acceptedBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#E6F5ED',
  },
  acceptedBadgeText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#2E9D65',
  },
  messagesArea: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    gap: 8,
    justifyContent: 'flex-end',
    minHeight: '100%',
  },
  systemMessage: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignSelf: 'center',
    maxWidth: '90%',
  },
  systemMessageText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 16,
  },
  bubble: {
    borderRadius: 16,
    padding: 14,
    maxWidth: '80%',
  },
  bubbleIn: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 4,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.border,
  },
  bubbleOut: {
    backgroundColor: colors.primary,
    borderTopRightRadius: 4,
    alignSelf: 'flex-end',
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
  },
  bubbleTextIn: {
    color: colors.navy,
  },
  bubbleTextOut: {
    color: colors.surface,
  },
  locationCard: {
    alignSelf: 'flex-end',
    width: 250,
    padding: 10,
    borderRadius: 16,
    backgroundColor: '#172B4D',
    gap: 8,
  },
  locationMap: {
    height: 84,
    borderRadius: 10,
    backgroundColor: '#2A426B',
    position: 'relative',
    overflow: 'hidden',
  },
  locationMapGrid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    // Grid pattern using border styling
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  locationPin: {
    position: 'absolute',
    left: '50%',
    top: 26,
    marginLeft: -13,
  },
  locationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  locationSubtitle: {
    fontSize: 12,
    color: '#CBD5E1',
  },
  deliveryStatus: {
    fontSize: 12,
    color: colors.textSecondary,
    alignSelf: 'flex-end',
  },
  closedText: {
    fontSize: 14,
    textAlign: 'center',
    color: colors.textSecondary,
    paddingVertical: 8,
  },
  inputArea: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 20,
    gap: 10,
  },
  quickRepliesScroll: {
    maxHeight: 50,
  },
  quickReplies: {
    flexDirection: 'row',
    gap: 8,
  },
  quickReplyPill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickReplyText: {
    fontSize: 13,
    color: colors.navy,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  plusButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: 15,
    color: colors.navy,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  messageTime: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  messageTimeOut: {
    color: 'rgba(255,255,255,0.7)',
  },
  emptyMessages: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyMessagesText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
