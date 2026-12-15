import { useRouter, type Href } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';

/**
 * 08 Dashboard Screen
 * Design reference: Dashboard.dc.html
 *
 * Shows comprehensive dashboard with stats, pending actions, charts, activity timeline,
 * badges, and community stats.
 */

type StatCardProps = {
  icon: React.ReactNode;
  number: string;
  label: string;
  link?: string;
  highlighted?: boolean;
};

type PendingActionProps = {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  link: string;
  iconColor: 'red' | 'yellow';
};

type TimelineItemProps = {
  title: string;
  subtitle: string;
  completed?: boolean;
};

type BadgeCardProps = {
  icon: React.ReactNode;
  label: string;
  locked?: boolean;
};

/** Timeline item component */
function TimelineItem({ title, subtitle, completed }: TimelineItemProps) {
  return (
    <View style={styles.timelineItem}>
      <View style={[styles.timelineDot, completed && styles.timelineDotCompleted]}>
        {completed && (
          <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
            <Path d="M5 12l5 5L20 7" />
          </Svg>
        )}
      </View>
      <View style={styles.timelineContent}>
        <AppText style={styles.timelineTitle}>{title}</AppText>
        <AppText style={styles.timelineSubtitle}>{subtitle}</AppText>
      </View>
    </View>
  );
}

/** Badge card component */
function BadgeCard({ icon, label, locked }: BadgeCardProps) {
  return (
    <View style={[styles.badgeCard, locked && styles.badgeCardLocked]}>
      <View style={[styles.badgeIcon, locked && styles.badgeIconLocked]}>{icon}</View>
      <AppText style={styles.badgeLabel}>{label}</AppText>
    </View>
  );
}

/** Stat card component */
function StatCard({ icon, number, label, link, highlighted }: StatCardProps & { color: string }) {
  const router = useRouter();
  const CardContent = (
    <View
      style={[
        styles.statCard,
        highlighted && { backgroundColor: '#FFFBF3', borderColor: '#F7D8A0' },
      ]}
    >
      <View style={styles.statIcon}>{icon}</View>
      <View style={styles.statContent}>
        <AppText style={styles.statNumber}>{number}</AppText>
        <AppText style={styles.statLabel}>{label}</AppText>
      </View>
    </View>
  );

  if (link) {
    return (
      <Pressable onPress={() => router.push(link as Href)} accessibilityRole="button">
        {CardContent}
      </Pressable>
    );
  }

  return CardContent;
}

/** Pending action card component */
function PendingAction({ icon, title, subtitle, link, iconColor }: PendingActionProps) {
  const router = useRouter();
  return (
    <Pressable
      style={styles.pendingActionCard}
      onPress={() => router.push(link as Href)}
      accessibilityRole="button"
    >
      <View style={[styles.pendingActionIcon, iconColor === 'yellow' && styles.iconYellow]}>
        {icon}
      </View>
      <View style={styles.pendingActionContent}>
        <AppText style={styles.pendingActionTitle}>{title}</AppText>
        <AppText style={styles.pendingActionSubtitle}>{subtitle}</AppText>
      </View>
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.8}>
        <Path d="m9 18 6-6-6-6" />
      </Svg>
    </Pressable>
  );
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  // Mock data
  const stats = [
    {
      icon: (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
          <Path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
        </Svg>
      ),
      number: '5',
      label: 'Donations completed',
      color: 'red',
    },
    {
      icon: (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
          <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
          <Path d="m9 12 2 2 4-4" />
        </Svg>
      ),
      number: '4',
      label: 'Verified by requesters',
      color: 'green',
    },
    {
      icon: (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
          <Path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
        </Svg>
      ),
      number: '1',
      label: 'Pending blood request',
      color: 'navy',
      link: '/(requests)' as any,
    },
    {
      icon: (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
          <Path d="M5 12l5 5L20 7" />
        </Svg>
      ),
      number: '2',
      label: 'Donor requests accepted',
      color: 'navy',
      link: '/(activity)' as any,
    },
    {
      icon: (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
          <Circle cx="12" cy="12" r="9" />
          <Path d="M12 7v5l3 2" />
        </Svg>
      ),
      number: '1',
      label: 'Awaiting confirmation',
      color: 'yellow',
      highlighted: true,
      link: '/(activity)/confirm-donation' as any,
    },
    {
      icon: (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
          <Path d="M20 6 9 17l-5-5" />
        </Svg>
      ),
      number: '3',
      label: 'Requests completed',
      color: 'gray',
      link: '/(activity)/history' as any,
    },
  ];

  const chartData = [
    { year: '2024', value: 1, height: 30 },
    { year: '2025', value: 1, height: 30 },
    { year: '2026', value: 2, height: 60, current: true },
  ];

  const timelineItems: TimelineItemProps[] = [
    {
      title: "Rakib H. marked donation complete",
      subtitle: 'Today, 1:40 PM · DMCH',
      completed: true,
    },
    {
      title: "Rakib H. accepted your B+ request",
      subtitle: 'Yesterday, 8:12 PM',
      completed: true,
    },
    {
      title: 'Request SDN-1873 sent to 14 donors',
      subtitle: 'Yesterday, 7:30 PM',
      completed: true,
    },
    {
      title: 'Your donation at Ibn Sina verified',
      subtitle: '2 Aug 2026',
      completed: false,
    },
  ];

  const badges: BadgeCardProps[] = [
    {
      icon: (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
          <Path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
        </Svg>
      ),
      label: 'First donation',
    },
    {
      icon: (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
          <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
          <Path d="m9 12 2 2 4-4" />
        </Svg>
      ),
      label: '3 verified',
    },
    {
      icon: (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.8}>
          <Circle cx="12" cy="9" r="6" />
          <Path d="m8.5 14-1.5 7 5-3 5 3-1.5-7" />
        </Svg>
      ),
      label: '5 verified · 1 to go',
      locked: true,
    },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Dashboard</AppText>
        <View style={styles.donorActiveBadge}>
          <AppText style={styles.donorActiveBadgeText}>Donor active</AppText>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Stats grid */}
          <View style={styles.statsGrid}>
            {stats.map((stat, index) => {
              const colorMap: Record<string, string> = {
                red: colors.primary,
                green: '#2E9D65',
                navy: colors.navy,
                yellow: '#D97706',
                gray: '#6B7280',
              };
              const IconWithColor = React.cloneElement(
                stat.icon as React.ReactElement<{ stroke?: string }>,
                { stroke: '#fff' }
              );
              return (
                <StatCard
                  key={index}
                  icon={
                    <View
                      style={[
                        styles.statIconContainer,
                        { backgroundColor: colorMap[stat.color] },
                      ]}
                    >
                      {IconWithColor}
                    </View>
                  }
                  number={stat.number}
                  label={stat.label}
                  link={stat.link}
                  highlighted={stat.highlighted}
                  color={stat.color}
                />
              );
            })}
          </View>

          {/* Pending actions */}
          <View style={styles.section}>
            <AppText style={styles.sectionTitle}>Pending actions</AppText>
            <View style={styles.pendingActionsContainer}>
              <PendingAction
                icon={
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
                    <Path d="M5 12l5 5L20 7" />
                  </Svg>
                }
                title="Confirm Rakib H.'s donation"
                subtitle="Marked complete 2 h ago · SDN-1873"
                link="/(app)/(activity)/confirm-donation"
                iconColor="yellow"
              />
              <PendingAction
                icon={
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
                    <Path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
                  </Svg>
                }
                title="New B+ request needs a reply"
                subtitle="Labaid Hospital · 3.1 km · expires in 5 h"
                link="/(app)/(activity)/incoming-request"
                iconColor="red"
              />
            </View>
          </View>

          {/* Donations per year chart */}
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <AppText style={styles.sectionTitle}>Donations per year</AppText>
              <AppText style={styles.chartLabel}>Verified only</AppText>
            </View>
            <View style={styles.chartContainer}>
              <View style={styles.chart}>
                {chartData.map((item, index) => (
                  <View key={index} style={styles.chartBar}>
                    <AppText style={styles.chartValue}>{item.value}</AppText>
                    <View
                      style={[
                        styles.chartBarFill,
                        { height: item.height },
                        item.current
                          ? { backgroundColor: colors.primary }
                          : { backgroundColor: '#F3B5BC' },
                      ]}
                    />
                  </View>
                ))}
              </View>
            </View>
            <View style={styles.chartYears}>
              {chartData.map((item, index) => (
                <AppText key={index} style={styles.chartYear}>
                  {item.year}
                </AppText>
              ))}
            </View>
          </View>

          {/* Recent activity timeline */}
          <View style={styles.activityCard}>
            <View style={styles.activityHeader}>
              <AppText style={styles.sectionTitle}>Recent activity</AppText>
              <Pressable
                onPress={() => router.push('/(activity)' as any)}
                accessibilityRole="button"
              >
                <AppText style={styles.linkText}>All activity</AppText>
              </Pressable>
            </View>
            <View style={styles.timeline}>
              {timelineItems.map((item, index) => (
                <TimelineItem key={index} {...item} />
              ))}
            </View>
          </View>

          {/* Badges */}
          <View style={styles.section}>
            <AppText style={styles.sectionTitle}>Badges</AppText>
            <View style={styles.badgesGrid}>
              {badges.map((badge, index) => (
                <BadgeCard key={index} {...badge} />
              ))}
            </View>
          </View>

          {/* Community stats */}
          <View style={styles.communityCard}>
            <View style={styles.communityIcon}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                <Circle cx="9" cy="8" r="3.5" />
                <Circle cx="17" cy="9" r="2.5" />
                <Path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M15 14.6c3 0 6.5 1.4 6.5 5.4" />
              </Svg>
            </View>
            <AppText style={styles.communityText}>
              <AppText style={styles.communityTextBold}>Dhanmondi community:</AppText> 38 verified
              donations this month across 212 active donors.
            </AppText>
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    minHeight: 64,
    backgroundColor: colors.surface,
    gap: 8,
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
  },
  donorActiveBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#E6F5ED',
  },
  donorActiveBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2E9D65',
  },
  scrollView: {
    flex: 1,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
    gap: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '48.5%',
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  statIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIcon: {},
  statContent: {
    gap: 2,
  },
  statNumber: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 24,
    color: colors.navy,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.navy,
  },
  pendingActionsContainer: {
    gap: 12,
  },
  pendingActionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  pendingActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconYellow: {
    backgroundColor: '#D97706',
  },
  pendingActionContent: {
    flex: 1,
    gap: 2,
  },
  pendingActionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  pendingActionSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  chartCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chartLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  chartContainer: {
    paddingHorizontal: 6,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 18,
    height: 120,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    justifyContent: 'flex-end',
  },
  chartValue: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.navy,
  },
  chartBarFill: {
    width: '100%',
    borderRadius: 8,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  chartYears: {
    flexDirection: 'row',
    gap: 18,
    paddingHorizontal: 6,
  },
  chartYear: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  activityCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 16,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  timeline: {
    gap: 0,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 16,
    position: 'relative',
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  timelineDotCompleted: {
    borderColor: '#2E9D65',
    backgroundColor: '#2E9D65',
  },
  timelineContent: {
    flex: 1,
    gap: 2,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  timelineSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  badgesGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  badgeCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: 6,
  },
  badgeCardLocked: {
    backgroundColor: '#F8FAFC',
    borderStyle: 'dashed',
  },
  badgeIcon: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeIconLocked: {
    backgroundColor: '#E5E7EB',
  },
  badgeLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
  },
  communityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#E8EDF5',
    borderWidth: 1,
    borderColor: '#E8EDF5',
    gap: 14,
  },
  communityIcon: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  communityText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.navy,
  },
  communityTextBold: {
    fontWeight: '600',
  },
});
