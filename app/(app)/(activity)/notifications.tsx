import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppHeader, AppText, ErrorState } from '@/components/ui';
import { conversationHref } from '@/features/chat/request-chats';
import {
  getDisputeNoticeText,
  getDocumentNoticeText,
  getBadgeNoticeText,
  getPointsNoticeText,
  getRatingNoticeText,
} from '@/features/notifications/notice-texts';
import { getClosedNoticeText } from '@/features/requests/request-rules';
import {
  useNotifications,
  useMarkAsRead,
  useMarkAllAsRead,
  type Notification,
  type NotificationType,
} from '@/features/notifications/use-notifications';
import { colors, components, radii, spacing, typography } from '@/theme';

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
    case 'INVITATION_RECEIVED':
    case 'INVITATION_DECLINED':
    case 'INVITATION_EXPIRED':
    case 'DONOR_QUESTION':
    case 'QUESTION_ANSWERED':
    case 'REQUEST_EXPIRED':
    case 'REQUEST_CLOSED':
    case 'DONOR_WITHDREW':
      return 'Requests';
    case 'DONATION_COMPLETED':
    case 'DONATION_APPROVED':
    case 'DONATION_DISPUTED':
    case 'RATING_RECEIVED':
    case 'POINTS_EARNED':
    case 'BADGE_EARNED':
    case 'DONATION_SCHEDULED':
    case 'DISPUTE_RESOLVED':
      return 'Donations';
    case 'LOCATION_RECONFIRMATION':
    case 'DIGEST':
    case 'DONATION_REMINDER':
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
    case 'DONOR_QUESTION':
    case 'QUESTION_ANSWERED':
      return { color: '#EEF2F6', path: 'M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z' };
    case 'REQUEST_ACCEPTED':
      return { color: '#E6F5ED', path: 'M5 12l5 5L20 7' };
    case 'DONOR_ALERT':
    case 'URGENT_REQUEST_ALERT':
    case 'INVITATION_RECEIVED':
      return { color: '#FDECEE', path: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z' };
    case 'DONATION_COMPLETED':
      return { color: '#FEF3E6', path: 'M5 12l5 5L20 7' };
    case 'DONATION_APPROVED':
    case 'DISPUTE_RESOLVED':
      return { color: '#E6F5ED', path: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6zM9 12l2 2 4-4' };
    case 'RATING_RECEIVED':
    case 'POINTS_EARNED':
    case 'BADGE_EARNED':
      return { color: '#FEF3E6', path: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' };
    case 'DONATION_DISPUTED':
      return { color: '#FEF3E6', path: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z' };
    case 'LOCATION_RECONFIRMATION':
    case 'DIGEST':
    case 'DONATION_REMINDER':
      return { color: '#EEF2F6', path: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2' };
    case 'DOCUMENT_VERIFIED':
      return { color: '#E6F5ED', path: 'M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z' };
    case 'INVITATION_DECLINED':
    case 'REQUEST_CLOSED':
    case 'DONOR_WITHDREW':
      return { color: '#FEF3E6', path: 'M18 6 6 18M6 6l12 12' }; // X icon
    case 'INVITATION_EXPIRED':
    case 'REQUEST_EXPIRED':
      return { color: '#FEF3E6', path: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2' }; // Clock
    case 'DONATION_SCHEDULED':
      return { color: '#E6F5ED', path: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z' }; // Calendar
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
        ? `${payload.senderName}: "${payload.preview || 'Sent a message'}"`
        : 'You have a new message';
    case 'CHAT_OPENED':
      return payload.initiatorName
        ? `Chat with ${payload.initiatorName} is now open`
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
      return payload.message || 'Your donation was confirmed. Thank you! You can now rate the requester.';
    case 'RATING_RECEIVED':
      return getRatingNoticeText(notification.payload);
    case 'POINTS_EARNED':
      return getPointsNoticeText(notification.payload);
    case 'BADGE_EARNED':
      return getBadgeNoticeText(notification.payload);
    case 'DONATION_DISPUTED':
      return 'The requester reported a problem with your donation. Tap for details.';
    case 'LOCATION_RECONFIRMATION':
      return "It's been a while since you updated your location. Update availability?";
    case 'DIGEST':
      return payload.message || 'You have new activity in your area';
    case 'DOCUMENT_VERIFIED':
      return getDocumentNoticeText(notification.payload);
    // V1 Release - New notification types
    case 'INVITATION_RECEIVED':
      return payload.requesterName
        ? `${payload.requesterName} needs ${payload.bloodGroup || 'blood'}. Can you help?`
        : `New ${payload.bloodGroup || 'blood'} donation request for you`;
    case 'INVITATION_DECLINED':
      return payload.donorName
        ? `${payload.donorName} declined your invitation${payload.reason ? ` - ${payload.reason}` : ''}`
        : 'A donor declined your invitation';
    case 'INVITATION_EXPIRED':
      return payload.donorName
        ? `Invitation to ${payload.donorName} has expired`
        : 'An invitation has expired';
    case 'DONOR_QUESTION':
      return `${payload.donorName || 'A donor'} asked: "${payload.question || 'Tap to read the question'}"`;
    case 'QUESTION_ANSWERED':
      return `${payload.requesterName || 'The requester'} answered: "${payload.answer || 'Tap to read the answer'}"`;
    case 'DONATION_SCHEDULED':
      return payload.scheduledTime
        ? `Donation scheduled for ${new Date(payload.scheduledTime).toLocaleDateString()}`
        : 'A donation has been scheduled';
    case 'DONATION_REMINDER':
      return payload.scheduledTime
        ? `Reminder: Donation scheduled for ${new Date(payload.scheduledTime).toLocaleString()}`
        : 'Reminder: You have a scheduled donation soon';
    case 'REQUEST_EXPIRED':
      return 'Your blood request has expired. Create a new one if still needed.';
    case 'REQUEST_CLOSED':
      return getClosedNoticeText(payload);
    case 'DONOR_WITHDREW':
      return payload.donorName
        ? `${payload.donorName} withdrew from your request${payload.reason ? ` - ${payload.reason}` : ''}`
        : 'A donor withdrew from your request';
    case 'DISPUTE_RESOLVED':
      return getDisputeNoticeText(notification.payload);
    default:
      return payload.message || 'You have a new notification';
  }
}

/** Get navigation href based on notification type and payload */
function getNotificationHref(notification: Notification): string {
  const refId = notification.referenceId;
  const payload = notification.payload as Record<string, string>;

  switch (notification.type) {
    case 'CHAT_MESSAGE':
    case 'CHAT_OPENED':
      return refId ? conversationHref(refId) : '/(activity)/chat';
    case 'REQUEST_ACCEPTED':
      return refId ? `/(requests)/${refId}` : '/(requests)';
    case 'DONOR_ALERT':
    case 'URGENT_REQUEST_ALERT':
    case 'INVITATION_RECEIVED':
    case 'QUESTION_ANSWERED':
      // Navigate to incoming-request screen
      // Try invitationId from payload first, then use requestId from payload or referenceId
      if (payload.invitationId) {
        return `/(activity)/incoming-request?id=${payload.invitationId}`;
      }
      // Use requestId from payload or referenceId - incoming-request screen handles lookup
      if (payload.requestId || refId) {
        return `/(activity)/incoming-request?requestId=${payload.requestId || refId}`;
      }
      // Fallback to activity screen which shows pending invitations
      return '/(activity)';
    case 'DONOR_QUESTION':
      return payload.invitationId
        ? `/(activity)/donor-response?invitationId=${payload.invitationId}`
        : `/(requests)/${refId}`;
    case 'DONATION_COMPLETED':
      return refId ? `/(activity)/confirm-donation?requestId=${refId}` : '/(activity)/confirm-donation';
    case 'DONATION_APPROVED':
      return '/(activity)/donation-history';
    case 'RATING_RECEIVED':
      if (payload.role === 'DONOR') return '/(activity)/donation-history';
      return refId ? `/(requests)/${refId}` : '/(requests)';
    case 'DONATION_DISPUTED':
      // Sent to the donor; only the requester can use the dispute form
      return refId ? `/(requests)/${refId}` : '/(activity)';
    case 'LOCATION_RECONFIRMATION':
      return '/(profile)/availability';
    case 'POINTS_EARNED':
      return '/(profile)/points';
    case 'BADGE_EARNED':
      return '/(profile)/badges';
    case 'DOCUMENT_VERIFIED':
      return payload.docType === 'BLOOD_REPORT' ? '/(profile)/blood-report' : '/(profile)';
    // V1 Release - New notification types
    case 'INVITATION_DECLINED':
    case 'INVITATION_EXPIRED':
    case 'DONOR_WITHDREW':
    case 'REQUEST_EXPIRED':
    case 'REQUEST_CLOSED':
      // Navigate to request details to see the status
      return refId ? `/(requests)/${refId}` : '/(requests)';
    case 'DONATION_SCHEDULED':
    case 'DONATION_REMINDER':
      // Navigate to schedule screen or activity
      return refId ? `/(activity)/schedule-donation?requestId=${refId}` : '/(activity)';
    case 'DISPUTE_RESOLVED':
      // Navigate to request details to see resolution
      return refId ? `/(requests)/${refId}` : '/(activity)';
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
  const router = useRouter();
  const [filter, setFilter] = useState<FilterType>('All');

  const { data: notifications, isLoading, error, refetch, isRefetching } = useNotifications();
  const markAsReadMutation = useMarkAsRead();
  const markAllAsReadMutation = useMarkAllAsRead();

  const filters: FilterType[] = ['All', 'Requests', 'Chats', 'Donations', 'Reminders'];

  // Memoize filtered and grouped notifications to avoid recomputation on every render
  const { todayNotifications, earlierNotifications, filteredCount } = useMemo(() => {
    const filtered = (notifications ?? []).filter((n) => {
      if (filter === 'All') return true;
      return getFilterCategory(n.type) === filter;
    });
    return {
      todayNotifications: filtered.filter((n) => isToday(n.createdAtEpochMs)),
      earlierNotifications: filtered.filter((n) => !isToday(n.createdAtEpochMs)),
      filteredCount: filtered.length,
    };
  }, [notifications, filter]);

  const hasUnread = useMemo(
    () => (notifications ?? []).some((n) => !n.readAtEpochMs),
    [notifications]
  );

  const isMarkingAll = markAllAsReadMutation.isPending;

  const handleMarkAllRead = useCallback(() => {
    if (!hasUnread || markAllAsReadMutation.isPending) return;
    markAllAsReadMutation.mutate(undefined, {
      onError: () => {
        Alert.alert('Error', 'Failed to mark notifications as read. Please try again.');
      },
    });
  }, [hasUnread, markAllAsReadMutation]);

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
      <AppHeader
        title="Notifications"
        backAction="back"
        rightAction={
          <Pressable
            onPress={handleMarkAllRead}
            style={[styles.markReadButton, (!hasUnread || isMarkingAll) && styles.markReadButtonDisabled]}
            accessibilityRole="button"
            accessibilityLabel="Mark all notifications as read"
            accessibilityState={{ disabled: !hasUnread || isMarkingAll, busy: isMarkingAll }}
            disabled={!hasUnread || isMarkingAll}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <AppText
              variant="body"
              color={!hasUnread || isMarkingAll ? 'textDisabled' : 'primary'}
              style={styles.markReadButtonText}
              numberOfLines={1}
            >
              {isMarkingAll ? 'Marking…' : 'Mark all read'}
            </AppText>
          </Pressable>
        }
      />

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
          {!isLoading && filteredCount === 0 && (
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
  markReadButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
    borderWidth: components.border.thick,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  markReadButtonDisabled: {
    opacity: 0.6,
  },
  markReadButtonText: {
    fontWeight: '600',
  },
  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  filterPill: {
    paddingHorizontal: spacing['md+'],
    paddingVertical: spacing['sm+'],
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: components.border.default,
    borderColor: colors.border,
  },
  filterPillActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  filterPillText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.navy,
  },
  filterPillTextActive: {
    color: colors.textInverse,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
  loadingContainer: {
    padding: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  emptyState: {
    padding: spacing.xxl,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: components.border.default,
    borderColor: colors.border,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyStateTitle: {
    ...typography.body,
    fontWeight: '600',
    color: colors.navy,
  },
  emptyStateSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  sectionLabel: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  list: {
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: components.border.default,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing['md+'],
    borderBottomWidth: components.border.default,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  notificationItemUnread: {
    backgroundColor: colors.primarySurface,
  },
  notificationIcon: {
    width: components.touchTarget.min,
    height: components.touchTarget.min,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationContent: {
    flex: 1,
    gap: 3,
  },
  notificationText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  notificationTextUnread: {
    fontWeight: '600',
    color: colors.textPrimary,
  },
  notificationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['xs+'],
  },
  bloodGroupBadgeTiny: {
    width: 30,
    height: 20,
    borderRadius: radii.xs,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeTinyText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textInverse,
  },
  notificationTime: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  unreadDot: {
    width: 9,
    height: 9,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    marginTop: spacing['xs+'],
  },
});
