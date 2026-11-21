import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
  AppCard,
  AppText,
  Avatar,
  BloodGroupBadge,
  ScreenContainer,
  StatCard,
  StatusBadge,
} from '@/components/ui';
import { useSessionStore } from '@/stores/session-store';
import { colors, radii, spacing } from '@/theme';

/**
 * Activity/Dashboard Screen
 *
 * Shows user's impact statistics and recent activity:
 * - Availability status
 * - Impact metrics (donations, lives saved, requests)
 * - Pending actions
 * - Recent activity timeline
 * - Quick links to key sections
 *
 * Route: /(activity)/
 */
export default function ActivityScreen() {
  const profile = useSessionStore((state) => state.profile);
  const isAvailable = profile?.isAvailable ?? false;

  return (
    <ScreenContainer scroll contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <AppText variant="h1">Dashboard</AppText>
        <StatusBadge
          label={isAvailable ? 'Available' : 'Not available'}
          tone={isAvailable ? 'success' : 'neutral'}
        />
      </View>

      {/* Impact Stats Grid */}
      <View style={styles.statsSection}>
        <AppText variant="h2" style={styles.sectionTitle}>
          Your Impact
        </AppText>
        <View style={styles.statsGrid}>
          <StatCard
            value={String(profile?.totalDonations ?? 0)}
            label="Total Donations"
            icon={<AppText style={styles.statIcon}>🩸</AppText>}
            trend="up"
            trendValue="+2 this year"
          />
          <StatCard
            value={String((profile?.totalDonations ?? 0) * 3)}
            label="Lives Saved"
            icon={<AppText style={styles.statIcon}>❤️</AppText>}
            trend="up"
            trendValue="Estimated"
          />
          <StatCard
            value="12"
            label="Requests Created"
            icon={<AppText style={styles.statIcon}>📋</AppText>}
            trend="neutral"
          />
          <StatCard
            value="8"
            label="People Helped"
            icon={<AppText style={styles.statIcon}>🤝</AppText>}
            trend="up"
            trendValue="+3 this month"
          />
          <StatCard
            value="45"
            label="Days Since Last"
            icon={<AppText style={styles.statIcon}>📅</AppText>}
            trend="neutral"
          />
          <StatCard
            value="156"
            label="Community Rank"
            icon={<AppText style={styles.statIcon}>🏆</AppText>}
            trend="up"
            trendValue="Top 5%"
          />
        </View>
      </View>

      {/* Pending Actions */}
      <View style={styles.pendingSection}>
        <View style={styles.sectionHeader}>
          <AppText variant="h2">Pending Actions</AppText>
          <View style={styles.badge}>
            <AppText variant="bodySmall" style={styles.badgeText}>
              3
            </AppText>
          </View>
        </View>
        <AppCard style={styles.pendingCard}>
          <PendingActionItem
            icon="📬"
            title="New blood request invitation"
            subtitle="2 donors need your help nearby"
            onPress={() => {
              /* TODO: Navigate to incoming requests */
            }}
          />
          <PendingActionItem
            icon="✅"
            title="Confirm donation completion"
            subtitle="Request #SDN-24-01874 needs confirmation"
            onPress={() => {
              /* TODO: Navigate to confirm donation */
            }}
          />
          <PendingActionItem
            icon="💬"
            title="Unread messages"
            subtitle="3 unread messages in your chats"
            onPress={() => {
              /* TODO: Navigate to chat */
            }}
          />
        </AppCard>
      </View>

      {/* Recent Activity Timeline */}
      <View style={styles.activitySection}>
        <AppText variant="h2" style={styles.sectionTitle}>
          Recent Activity
        </AppText>
        <View style={styles.timeline}>
          {MOCK_ACTIVITY.map((activity, index) => (
            <ActivityTimelineItem key={index} activity={activity} isLast={index === MOCK_ACTIVITY.length - 1} />
          ))}
        </View>
      </View>

      {/* Quick Links */}
      <View style={styles.quickLinksSection}>
        <AppText variant="h2" style={styles.sectionTitle}>
          Quick Links
        </AppText>
        <View style={styles.quickLinksGrid}>
          <QuickLinkTile
            icon="📋"
            label="My Requests"
            count="12"
            onPress={() => router.push('/(requests)')}
          />
          <QuickLinkTile
            icon="🩸"
            label="Donation History"
            count={String(profile?.totalDonations ?? 0)}
            onPress={() => {
              /* TODO: Navigate to donation history */
            }}
          />
          <QuickLinkTile
            icon="💬"
            label="Messages"
            count="3"
            onPress={() => {
              /* TODO: Navigate to chat */
            }}
          />
          <QuickLinkTile
            icon="🔍"
            label="Find Donors"
            onPress={() => router.push('/(donors)')}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

/** Pending Action Item Component */
function PendingActionItem({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.pendingItem, pressed && styles.pendingItemPressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <AppText style={styles.pendingIcon}>{icon}</AppText>
      <View style={styles.pendingContent}>
        <AppText variant="body" style={styles.pendingTitle}>
          {title}
        </AppText>
        <AppText variant="bodySmall" color="textSecondary">
          {subtitle}
        </AppText>
      </View>
      <AppText style={styles.chevron}>›</AppText>
    </Pressable>
  );
}

/** Activity Timeline Item Component */
function ActivityTimelineItem({ activity, isLast }: { activity: Activity; isLast: boolean }) {
  return (
    <View style={styles.timelineItem}>
      <View style={styles.timelineDot}>
        <View style={[styles.dot, getDotColor(activity.type)]} />
        {!isLast && <View style={styles.line} />}
      </View>
      <Pressable style={styles.activityCard}>
        <View style={styles.activityHeader}>
          <BloodGroupBadge bloodGroup={activity.bloodGroup} size="sm" />
          <StatusBadge label={activity.status} tone={getStatusTone(activity.type)} />
        </View>
        <AppText variant="body" style={styles.activityTitle}>
          {activity.title}
        </AppText>
        <AppText variant="bodySmall" color="textSecondary">
          {activity.subtitle}
        </AppText>
        <AppText variant="bodySmall" color="textSecondary" style={styles.activityTime}>
          {activity.time}
        </AppText>
      </Pressable>
    </View>
  );
}

/** Quick Link Tile Component */
function QuickLinkTile({
  icon,
  label,
  count,
  onPress,
}: {
  icon: string;
  label: string;
  count?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.quickLinkTile, pressed && styles.quickLinkTilePressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <AppText style={styles.quickLinkIcon}>{icon}</AppText>
      <AppText variant="bodySmall" style={styles.quickLinkLabel}>
        {label}
      </AppText>
      {count && (
        <View style={styles.countBadge}>
          <AppText variant="bodySmall" style={styles.countText}>
            {count}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

/** Get dot color based on activity type */
function getDotColor(type: string) {
  switch (type) {
    case 'donation':
      return { backgroundColor: colors.success };
    case 'request':
      return { backgroundColor: colors.primary };
    case 'response':
      return { backgroundColor: colors.navy };
    default:
      return { backgroundColor: colors.textSecondary };
  }
}

/** Get status tone */
function getStatusTone(type: string): 'success' | 'error' | 'info' | 'neutral' {
  switch (type) {
    case 'donation':
      return 'success';
    case 'request':
      return 'error';
    case 'response':
      return 'info';
    default:
      return 'neutral';
  }
}

/** Activity type */
type Activity = {
  type: 'donation' | 'request' | 'response';
  bloodGroup: string;
  status: string;
  title: string;
  subtitle: string;
  time: string;
};

/** Mock activity data */
const MOCK_ACTIVITY: Activity[] = [
  {
    type: 'donation',
    bloodGroup: 'A_POSITIVE',
    status: 'Completed',
    title: 'Blood donation completed',
    subtitle: 'Dhaka Medical College Hospital',
    time: '2 hours ago',
  },
  {
    type: 'request',
    bloodGroup: 'O_NEGATIVE',
    status: 'Active',
    title: 'Blood request created',
    subtitle: 'Square Hospital - 1 unit needed',
    time: '5 hours ago',
  },
  {
    type: 'response',
    bloodGroup: 'B_POSITIVE',
    status: 'Accepted',
    title: 'Donation request accepted',
    subtitle: 'Ahmed Hassan accepted your request',
    time: 'Yesterday',
  },
  {
    type: 'donation',
    bloodGroup: 'A_POSITIVE',
    status: 'Verified',
    title: 'Donation verified',
    subtitle: 'United Hospital - Request #SDN-24-01870',
    time: '3 days ago',
  },
];

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    padding: spacing.base,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statsSection: {
    gap: spacing.base,
  },
  sectionTitle: {
    marginBottom: spacing.xs,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statIcon: {
    fontSize: 20,
  },
  pendingSection: {
    gap: spacing.base,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    backgroundColor: colors.error,
    borderRadius: radii.full,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: colors.textInverse,
    fontWeight: '700',
    fontSize: 11,
  },
  pendingCard: {
    padding: 0,
  },
  pendingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pendingItemPressed: {
    backgroundColor: colors.background,
  },
  pendingIcon: {
    fontSize: 24,
  },
  pendingContent: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  pendingTitle: {
    fontWeight: '600',
  },
  chevron: {
    fontSize: 24,
    color: colors.textSecondary,
  },
  activitySection: {
    gap: spacing.base,
  },
  timeline: {
    gap: spacing.base,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: spacing.base,
  },
  timelineDot: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: spacing.xs,
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: colors.border,
  },
  activityCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.base,
    gap: spacing.xs,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs / 2,
  },
  activityTitle: {
    fontWeight: '600',
  },
  activityTime: {
    marginTop: spacing.xs / 2,
  },
  quickLinksSection: {
    gap: spacing.base,
  },
  quickLinksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  quickLinkTile: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.base,
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 100,
    justifyContent: 'center',
    position: 'relative',
  },
  quickLinkTilePressed: {
    opacity: 0.7,
    backgroundColor: colors.background,
  },
  quickLinkIcon: {
    fontSize: 32,
  },
  quickLinkLabel: {
    textAlign: 'center',
    fontWeight: '600',
  },
  countBadge: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countText: {
    color: colors.textInverse,
    fontWeight: '700',
    fontSize: 11,
  },
});

