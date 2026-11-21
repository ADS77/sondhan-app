import { StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, spacing } from '@/theme';

import { AppText } from './app-text';

type TimelineItemStatus = 'done' | 'in-progress' | 'pending';

export type TimelineItem = {
  /** Current status of this timeline step */
  status: TimelineItemStatus;

  /** Title/label for this step */
  title: string;

  /** Optional detailed description */
  description?: string;

  /** Optional timestamp (e.g., "2 hours ago", "Jan 15, 2024") */
  timestamp?: string;
};

type TimelineProps = {
  /** Array of timeline items to display */
  items: TimelineItem[];

  /** Custom style overrides for the container */
  style?: ViewStyle;
};

/**
 * Timeline component displaying sequential progress steps.
 *
 * Used in request details to show donation workflow progression:
 * Created → Active → Donor Accepted → Completed → Verified
 *
 * Visual indicators:
 * - Done: Green circle with checkmark
 * - In-progress: Blue pulsing circle
 * - Pending: Gray empty circle
 *
 * @example
 * <Timeline
 *   items={[
 *     { status: 'done', title: 'Request created', timestamp: '2 hours ago' },
 *     { status: 'in-progress', title: 'Donor accepted', description: 'Rakib H.' },
 *     { status: 'pending', title: 'Donation completed' },
 *   ]}
 * />
 */
export function Timeline({ items, style }: TimelineProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <View style={[styles.container, style]}>
      {items.map((item, index) => (
        <TimelineItemView
          key={index}
          item={item}
          isLast={index === items.length - 1}
          isFirst={index === 0}
        />
      ))}
    </View>
  );
}

type TimelineItemViewProps = {
  item: TimelineItem;
  isLast: boolean;
  isFirst: boolean;
};

function TimelineItemView({ item, isLast, isFirst }: TimelineItemViewProps) {
  const { status, title, description, timestamp } = item;

  return (
    <View style={styles.itemContainer}>
      {/* Dot indicator column */}
      <View style={styles.dotColumn}>
        {/* Line above (hidden for first item) */}
        {!isFirst && <View style={[styles.line, getLineStyle(status)]} />}

        {/* Status dot */}
        <View style={[styles.dot, getDotStyle(status)]}>
          {status === 'done' && <AppText style={styles.checkmark}>✓</AppText>}
        </View>

        {/* Line below (hidden for last item) */}
        {!isLast && <View style={[styles.line, getLineStyle(status)]} />}
      </View>

      {/* Content column */}
      <View style={styles.contentColumn}>
        <View style={styles.textContainer}>
          <AppText
            variant="bodySmall"
            style={[styles.title, status !== 'pending' && styles.titleActive]}
          >
            {title}
          </AppText>

          {description && (
            <AppText variant="bodySmall" color="textSecondary" style={styles.description}>
              {description}
            </AppText>
          )}

          {timestamp && (
            <AppText variant="caption" color="textMuted" style={styles.timestamp}>
              {timestamp}
            </AppText>
          )}
        </View>
      </View>
    </View>
  );
}

function getDotStyle(status: TimelineItemStatus): ViewStyle {
  switch (status) {
    case 'done':
      return {
        backgroundColor: colors.success,
        borderColor: colors.success,
      };
    case 'in-progress':
      return {
        backgroundColor: colors.info,
        borderColor: colors.info,
      };
    case 'pending':
      return {
        backgroundColor: colors.surface,
        borderColor: colors.border,
      };
  }
}

function getLineStyle(status: TimelineItemStatus): ViewStyle {
  if (status === 'done') {
    return { backgroundColor: colors.success };
  }
  return { backgroundColor: colors.border };
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.xs,
  },
  itemContainer: {
    flexDirection: 'row',
    minHeight: 60,
  },
  dotColumn: {
    width: 32,
    alignItems: 'center',
  },
  line: {
    width: 2,
    flex: 1,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: spacing.xs / 2,
  },
  checkmark: {
    color: colors.textInverse,
    fontSize: 11,
    fontWeight: 'bold',
    lineHeight: 12,
  },
  contentColumn: {
    flex: 1,
    paddingLeft: spacing.sm,
    paddingBottom: spacing.sm,
  },
  textContainer: {
    gap: spacing.xs / 2,
  },
  title: {
    fontWeight: '600',
    color: colors.textSecondary,
  },
  titleActive: {
    color: colors.textPrimary,
  },
  description: {
    marginTop: spacing.xs / 2,
  },
  timestamp: {
    marginTop: spacing.xs / 2,
  },
});
