import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AppText, ErrorState } from '@/components/ui';
import {
  useNotifications,
  useMarkAsRead,
  useMarkAllAsRead,
  type Notification,
  type NotificationType,
} from '@/features/notifications/use-notifications';
import { colors } from '@/theme';

/**
 * 31 Notifications Screen
 * Design reference: Notifications.dc.html
 *
 * Notification center showing grouped notifications with filters.
 */

type FilterType = 'All' | 'Requests' | 'Chats' | 'Donations' | 'Reminders';

/** Map server notification type to filter category */
function getFilterCategory(type: NotificationType): FilterType {
  switch (type) {
    case 'CHAT_MESSAGE':
    case 'CHAT_OPENED':
      return 'Chats';
    case 'REQUEST_ACCEPTED':
    case 'DONOR_ALERT':
    case 'URGENT_REQUEST_ALERT':
      return 'Requests';
    case 'DONATION_COMPLETED':
    case 'DONATION_APPROVED':
    case 'DONATION_DISPUTED':
      return 'Donations';
    case 'LOCATION_RECONFIRMATION':
    case 'DIGEST':
      return 'Reminders';
    default:
      return 'All';
  }
}

/** Get icon config based on notification type */
function getIconConfig(type: NotificationType): { color: string; path: string } {
  switch (type) {
    case 'CHAT_MESSAGE':
    case 'CHAT_OPENED':
      return { color: '#EEF2F6', path: 'M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z' };
    case 'REQUEST_ACCEPTED':
      return { color: '#E6F5ED', path: 'M5 12l5 5L20 7' };
    case 'DONOR_ALERT':
    case 'URGENT_REQUEST_ALERT':
      return { color: '#FDECEE', path: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z' };
    case 'DONATION_COMPLETED':
      return { color: '#FEF3E6', path: 'M5 12l5 5L20 7' };
    case 'DONATION_APPROVED':
      return { color: '#E6F5ED', path: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6zM9 12l2 2 4-4' };
    case 'DONATION_DISPUTED':
      return { color: '#FEF3E6', path: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z' };
    case 'LOCATION_RECONFIRMATION':
    case 'DIGEST':
      return { color: '#EEF2F6', path: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2' };
    case 'DOCUMENT_VERIFIED':
      return { color: '#E6F5ED', path: 'M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z' };
    default:
      return { color: '#F1F5F9', path: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z' };
  }
}

/** Generate notification text based on type and payload */
function getNotificationText(notification: Notification): string {
  const payload = notification.payload as Record<string, string>;

  switch (notification.type) {
    case 'CHAT_MESSAGE':
      return payload.senderName
        ? `${payload.senderName}: "${payload.message || 'Sent a message'}"`
        : 'You have a new message';
    case 'CHAT_OPENED':
      return payload.senderName
        ? `Chat with ${payload.senderName} is now open`
        : 'A chat has been opened';
    case 'REQUEST_ACCEPTED':
      return payload.donorName
        ? `${payload.donorName} accepted your request${payload.requestId ? ` ${payload.requestId}` : ''}. Chat is now open.`
        : 'A donor accepted your request';
    case 'DONOR_ALERT':
    case 'URGENT_REQUEST_ALERT':
      return payload.message || `New ${payload.bloodGroup || ''} request near you`;
    case 'DONATION_COMPLETED':
      return payload.donorName
        ? `${payload.donorName} marked the donation as completed. Please confirm.`
        : 'A donation was marked as completed';
    case 'DONATION_APPROVED':
      return payload.message || 'Your donation was confirmed. Thank you!';
    case 'DONATION_DISPUTED':
      return payload.requestId
        ? `A donation completion for ${payload.requestId} was disputed. Add your clarification.`
        : 'A donation was disputed';
    case 'LOCATION_RECONFIRMATION':
      return "It's been a while since you updated your location. Update availability?";
    case 'DIGEST':
      return payload.message || 'You have new activity in your area';
    case 'DOCUMENT_VERIFIED':
      return payload.documentType
        ? `Your ${payload.documentType} has been verified`
        : 'Your document has been verified';
    default:
      return payload.message || 'You have a new notification';
  }
}

/** Get navigation href based on notification type and payload */
function getNotificationHref(notification: Notification): string {
  const payload = notification.payload as Record<string, string>;
  const refId = notification.referenceId;

  switch (notification.type) {
    case 'CHAT_MESSAGE':
    case 'CHAT_OPENED':
      return refId ? `/(activity)/chat/${refId}` : '/(activity)/chat';
    case 'REQUEST_ACCEPTED':
      return refId ? `/(requests)/${refId}` : '/(requests)';
    case 'DONOR_ALERT':
    case 'URGENT_REQUEST_ALERT':
      return refId ? `/(activity)/incoming-request?id=${refId}` : '/(activity)/incoming-request';
    case 'DONATION_COMPLETED':
      return refId ? `/(activity)/confirm-donation?id=${refId}` : '/(activity)/confirm-donation';
    case 'DONATION_APPROVED':
      return '/(activity)/donation-history';
    case 'DONATION_DISPUTED':
      return refId ? `/(activity)/dispute?id=${refId}` : '/(activity)/dispute';
    case 'LOCATION_RECONFIRMATION':
      return '/(profile)/availability';
    case 'DOCUMENT_VERIFIED':
      return '/(profile)';
    default:
      return '/(activity)';
  }
}

/** Extract blood group from payload if available */
function getBloodGroup(notification: Notification): string | undefined {
  const payload = notification.payload as Record<string, string>;
  return payload.bloodGroup;
}

/** Format timestamp for display */
function formatTime(epochMs: number): string {
  const date = new Date(epochMs);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return `${diffDays} days ago`;
  } else {
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
  }
}

/** Check if notification is from today */
function isToday(epochMs: number): boolean {
  const date = new Date(epochMs);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [filter, setFilter] = useState<FilterType>('All');

  const { data: notifications, isLoading, error, refetch, isRefetching } = useNotifications();
  const markAsReadMutation = useMarkAsRead();
  const markAllAsReadMutation = useMarkAllAsRead();

  const filters: FilterType[] = ['All', 'Requests', 'Chats', 'Donations', 'Reminders'];

  // Filter notifications by category
  const filteredNotifications = (notifications ?? []).filter((n) => {
    if (filter === 'All') return true;
    return getFilterCategory(n.type) === filter;
  });

  // Group by Today vs Earlier
  const todayNotifications = filteredNotifications.filter((n) => isToday(n.createdAtEpochMs));
  const earlierNotifications = filteredNotifications.filter((n) => !isToday(n.createdAtEpochMs));

  const handleMarkAllRead = useCallback(() => {
    markAllAsReadMutation.mutate();
  }, [markAllAsReadMutation]);

  const handleNotificationPress = useCallback(
    (notification: Notification) => {
      // Mark as read if unread
      if (!notification.readAtEpochMs) {
        markAsReadMutation.mutate(notification.id);
      }
      // Navigate
      router.push(getNotificationHref(notification) as any);
    },
    [router, markAsReadMutation]
  );

  const renderNotification = (notification: Notification) => {
    const iconConfig = getIconConfig(notification.type);
    const isUnread = !notification.readAtEpochMs;
    const bloodGroup = getBloodGroup(notification);

    return (
      <Pressable
        key={notification.id}
        style={[styles.notificationItem, isUnread && styles.notificationItemUnread]}
        onPress={() => handleNotificationPress(notification)}
        accessibilityRole="button"
      >
        <View style={[styles.notificationIcon, { backgroundColor: iconConfig.color }]}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
            <Path d={iconConfig.path} />
          </Svg>
        </View>
        <View style={styles.notificationContent}>
          <AppText style={[styles.notificationText, isUnread && styles.notificationTextUnread]}>
            {getNotificationText(notification)}
          </AppText>
          <View style={styles.notificationMeta}>
            {bloodGroup && (
              <View style={styles.bloodGroupBadgeTiny}>
                <AppText style={styles.bloodGroupBadgeTinyText}>{bloodGroup}</AppText>
              </View>
            )}
            <AppText style={styles.notificationTime}>{formatTime(notification.createdAtEpochMs)}</AppText>
          </View>
        </View>
        {isUnread && <View style={styles.unreadDot} />}
      </Pressable>
    );
  };

  if (error) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ErrorState
          title="Failed to load notifications"
          description="Could not load your notifications. Please try again."
          onRetry={() => void refetch()}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Notifications</AppText>
        <Pressable
          onPress={handleMarkAllRead}
          style={styles.markReadButton}
          accessibilityRole="button"
          disabled={markAllAsReadMutation.isPending}
        >
          <AppText style={styles.markReadButtonText}>
            {markAllAsReadMutation.isPending ? 'Marking...' : 'Mark all read'}
          </AppText>
        </Pressable>
      </View>

      {/* Filter pills */}
      <View style={styles.filterContainer}>
        {filters.map((f) => (
          <Pressable
            key={f}
            style={[styles.filterPill, filter === f && styles.filterPillActive]}
            onPress={() => setFilter(f)}
            accessibilityRole="button"
          >
            <AppText style={[styles.filterPillText, filter === f && styles.filterPillTextActive]}>{f}</AppText>
          </Pressable>
        ))}
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} />}
      >
        <View style={styles.body}>
          {/* Loading state */}
          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <AppText style={styles.loadingText}>Loading notifications...</AppText>
            </View>
          )}

          {/* Empty state */}
          {!isLoading && filteredNotifications.length === 0 && (
            <View style={styles.emptyState}>
              <AppText style={styles.emptyStateTitle}>No notifications</AppText>
              <AppText style={styles.emptyStateSubtitle}>
                {filter === 'All'
                  ? "You're all caught up! Check back later."
                  : `No ${filter.toLowerCase()} notifications.`}
              </AppText>
            </View>
          )}

          {/* Today */}
          {!isLoading && todayNotifications.length > 0 && (
            <>
              <AppText style={styles.sectionLabel}>Today</AppText>
              <View style={styles.list}>{todayNotifications.map(renderNotification)}</View>
            </>
          )}

          {/* Earlier */}
          {!isLoading && earlierNotifications.length > 0 && (
            <>
              <AppText style={[styles.sectionLabel, todayNotifications.length > 0 && { marginTop: 8 }]}>
                Earlier
              </AppText>
              <View style={styles.list}>{earlierNotifications.map(renderNotification)}</View>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 12,
    paddingRight: 8,
    paddingTop: 12,
    paddingBottom: 10,
    minHeight: 64,
    backgroundColor: colors.surface,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    color: colors.navy,
    textAlign: 'center',
  },
  markReadButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  markReadButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterPillActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  filterPillText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  filterPillTextActive: {
    color: colors.surface,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    padding: 20,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 8,
  },
  loadingContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  emptyState: {
    padding: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: 8,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  list: {
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  notificationItemUnread: {
    backgroundColor: '#FFF7F8',
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationContent: {
    flex: 1,
    gap: 3,
  },
  notificationText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#334155',
  },
  notificationTextUnread: {
    fontWeight: '600',
    color: '#1F2937',
  },
  notificationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bloodGroupBadgeTiny: {
    width: 30,
    height: 20,
    borderRadius: 6,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeTinyText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 11,
    color: colors.surface,
  },
  notificationTime: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  unreadDot: {
    width: 9,
    height: 9,
    borderRadius: 999,
    backgroundColor: colors.primary,
    marginTop: 6,
  },
});
