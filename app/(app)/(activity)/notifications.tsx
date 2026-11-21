import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import {
  AppText,
  EmptyState,
  ErrorState,
  LoadingState,
  ScreenContainer,
  SecondaryButton,
  SegmentedControl,
} from '@/components/ui';
import { NotificationItem } from '@/features/notifications/notification-item';
import {
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
  useNotifications,
} from '@/features/notifications/use-notifications';
import { colors, spacing } from '@/theme';

type TabFilter = 'all' | 'unread';

/**
 * Notifications Screen
 *
 * Shows list of user notifications with:
 * - Tab filtering (All / Unread)
 * - Mark as read functionality
 * - Mark all as read button
 * - Pull to refresh
 * - Empty states
 * - Auto-polling every 30s
 *
 * Route: /(activity)/notifications
 */
export default function NotificationsScreen() {
  const [filter, setFilter] = useState<TabFilter>('all');

  const {
    data,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useNotifications(filter === 'unread', true);

  const { mutate: markAsRead } = useMarkNotificationAsRead();
  const { mutate: markAllAsRead, isPending: isMarkingAll } = useMarkAllNotificationsAsRead();

  const notifications = data?.notifications ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  const handleNotificationPress = (id: string, isRead: boolean) => {
    // Mark as read if unread
    if (!isRead) {
      markAsRead(id);
    }

    // TODO: Navigate based on notification type
    // For now, just mark as read
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead();
  };

  if (isLoading && !isRefetching) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading notifications..." />
      </ScreenContainer>
    );
  }

  if (error) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Failed to load notifications"
          description="Could not load your notifications. Please try again."
          onRetry={() => void refetch()}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.container}>
        {/* Header */}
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
          <AppText variant="h1">Notifications</AppText>
        </View>

        {/* Filter and Actions */}
        <View style={styles.controls}>
          <SegmentedControl
            options={[
              { label: 'All', value: 'all' },
              { label: `Unread (${unreadCount})`, value: 'unread' },
            ]}
            selectedValue={filter}
            onChange={(value) => setFilter(value as TabFilter)}
            style={styles.segmentedControl}
          />

          {unreadCount > 0 && (
            <SecondaryButton
              label="Mark all as read"
              onPress={handleMarkAllAsRead}
              loading={isMarkingAll}
              style={styles.markAllButton}
            />
          )}
        </View>

        {/* Notifications List */}
        {notifications.length === 0 ? (
          <EmptyState
            title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            description={
              filter === 'unread'
                ? 'You have no unread notifications'
                : 'You will receive notifications about blood requests, donations, and messages here.'
            }
          />
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <NotificationItem
                notification={item}
                onPress={() => handleNotificationPress(item.id, item.isRead)}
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
  controls: {
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.sm,
  },
  segmentedControl: {
    width: '100%',
  },
  markAllButton: {
    alignSelf: 'flex-start',
  },
  list: {
    flexGrow: 1,
  },
});
