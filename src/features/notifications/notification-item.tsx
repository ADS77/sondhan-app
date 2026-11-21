import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';
import type { Notification, NotificationType } from '@/api/schemas';

type NotificationItemProps = {
  notification: Notification;
  onPress: () => void;
};

/**
 * NotificationItem Component
 *
 * Displays a single notification in the list with:
 * - Type icon
 * - Title and message
 * - Timestamp
 * - Read/unread indicator
 */
export function NotificationItem({ notification, onPress }: NotificationItemProps) {
  const icon = getNotificationIcon(notification.type);
  const timeAgo = formatTimeAgo(notification.createdAt);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        !notification.isRead && styles.unread,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${notification.title}. ${notification.message}`}
      accessibilityHint={notification.isRead ? 'Read notification' : 'Unread notification'}
    >
      <View style={styles.iconContainer}>
        <AppText style={styles.icon}>{icon}</AppText>
        {!notification.isRead && <View style={styles.unreadDot} />}
      </View>

      <View style={styles.content}>
        <AppText variant="body" style={styles.title}>
          {notification.title}
        </AppText>
        <AppText variant="bodySmall" color="textSecondary" numberOfLines={2}>
          {notification.message}
        </AppText>
        <AppText variant="caption" color="textSecondary" style={styles.time}>
          {timeAgo}
        </AppText>
      </View>
    </Pressable>
  );
}

/** Get icon for notification type */
function getNotificationIcon(type: NotificationType): string {
  switch (type) {
    case 'request_response':
      return '✅';
    case 'donation_reminder':
      return '⏰';
    case 'request_urgent':
      return '🚨';
    case 'request_fulfilled':
      return '🎉';
    case 'new_message':
      return '💬';
    case 'verification_approved':
      return '✓';
    case 'donation_confirmed':
      return '🩸';
    case 'general':
    default:
      return 'ℹ️';
  }
}

/** Format timestamp to relative time */
function formatTimeAgo(isoString: string): string {
  const now = new Date();
  const date = new Date(isoString);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: spacing.base,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  unread: {
    backgroundColor: colors.primaryLight,
  },
  pressed: {
    opacity: 0.7,
    backgroundColor: colors.background,
  },
  iconContainer: {
    position: 'relative',
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 20,
  },
  unreadDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  content: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  title: {
    fontWeight: '600',
  },
  time: {
    marginTop: spacing.xs / 2,
  },
});
