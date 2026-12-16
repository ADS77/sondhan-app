import { router, useIsFocused } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppText,
  Avatar,
  EmptyState,
  ErrorState,
  LoadingState,
  ScreenContainer,
} from '@/components/ui';
import { conversationHref } from '@/features/chat/request-chats';
import { useConversations, type ChatSummary } from '@/features/chat/use-chat';
import { colors, radii, spacing } from '@/theme';

/**
 * Chat List Screen
 *
 * Shows list of active conversations with:
 * - Avatar and participant name
 * - Last message preview
 * - Unread count badge
 * - Pull to refresh
 * - Auto-polling every 5s
 *
 * Route: /(activity)/chat/
 */
export default function ChatListScreen() {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const {
    data: loadedConversations,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useConversations(isFocused);
  const conversations = loadedConversations ?? [];

  const totalUnreadCount = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  if (isLoading && !isRefetching) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading conversations..." />
      </ScreenContainer>
    );
  }

  // A failed refresh keeps the list on screen
  if (error && !loadedConversations) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Failed to load conversations"
          description="Could not load your messages. Please try again."
          onRetry={() => void refetch()}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.container}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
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
          <View style={styles.headerTitle}>
            <AppText variant="h1">Messages</AppText>
            {totalUnreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <AppText style={styles.unreadBadgeText}>
                  {totalUnreadCount > 9 ? '9+' : totalUnreadCount}
                </AppText>
              </View>
            )}
          </View>
        </View>

        {/* Conversations List */}
        {conversations.length === 0 ? (
          <EmptyState
            title="No messages yet"
            description="Start a conversation with donors or requesters to coordinate blood donations."
          />
        ) : (
          <FlatList
            data={conversations}
            keyExtractor={(item) => item.chatId}
            renderItem={({ item }) => (
              <ConversationItem
                conversation={item}
                onPress={() => router.push(conversationHref(item.chatId) as any)}
              />
            )}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            onRefresh={() => void refetch()}
            refreshing={isRefetching}
          />
        )}
      </View>
    </ScreenContainer>
  );
}

/** Conversation Item Component */
function ConversationItem({
  conversation,
  onPress,
}: {
  conversation: ChatSummary;
  onPress: () => void;
}) {
  const timeAgo = conversation.lastMessageAtEpochMs
    ? formatTimeAgo(conversation.lastMessageAtEpochMs)
    : '';
  const isUnread = conversation.unreadCount > 0;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.conversationItem,
        isUnread && styles.conversationItemUnread,
        pressed && styles.conversationItemPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Chat with ${conversation.counterpartName}${isUnread ? `, ${conversation.unreadCount} unread messages` : ''}`}
    >
      <Avatar
        name={conversation.counterpartName}
        size="default"
      />

      <View style={styles.conversationContent}>
        <View style={styles.conversationHeader}>
          <View style={styles.nameRow}>
            <AppText variant="body" style={styles.participantName} numberOfLines={1}>
              {conversation.counterpartName}
            </AppText>
          </View>
          <AppText variant="caption" color="textSecondary">
            {timeAgo}
          </AppText>
        </View>

        <View style={styles.messageRow}>
          <AppText
            variant="bodySmall"
            color={isUnread ? 'textPrimary' : 'textSecondary'}
            numberOfLines={1}
            style={[styles.lastMessage, isUnread && styles.lastMessageUnread]}
          >
            {conversation.lastMessagePreview || 'No messages yet'}
          </AppText>
          {isUnread && (
            <View style={styles.unreadCountBadge}>
              <AppText style={styles.unreadCountText}>
                {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
              </AppText>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

/** Format timestamp to relative time */
function formatTimeAgo(epochMs: number): string {
  const now = Date.now();
  const diffMs = now - epochMs;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;

  return new Date(epochMs).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    gap: spacing.xs,
    padding: spacing.base,
    paddingBottom: spacing.sm,
  },
  backButton: {
    padding: spacing.xs,
    marginLeft: -spacing.xs,
    marginBottom: spacing.xs,
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  unreadBadge: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadBadgeText: {
    color: colors.textInverse,
    fontWeight: '700',
    fontSize: 11,
  },
  list: {
    flexGrow: 1,
  },
  conversationItem: {
    flexDirection: 'row',
    padding: spacing.base,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  conversationItemUnread: {
    backgroundColor: colors.primaryLight,
  },
  conversationItemPressed: {
    opacity: 0.7,
    backgroundColor: colors.background,
  },
  conversationContent: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  nameRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  participantName: {
    fontWeight: '600',
    flex: 1,
  },
  messageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  lastMessage: {
    flex: 1,
  },
  lastMessageUnread: {
    fontWeight: '600',
  },
  unreadCountBadge: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadCountText: {
    color: colors.textInverse,
    fontWeight: '700',
    fontSize: 11,
  },
});
