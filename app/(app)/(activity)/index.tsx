import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { toApiError } from '@/api/errors';
import { AppText, ErrorState } from '@/components/ui';
import { useDonorActivity, useRequesterActivity } from '@/features/activity/use-activity';
import { colors } from '@/theme';

/**
 * 19 Activity Screen
 * Design reference: Activity.dc.html
 *
 * Main activity feed with role toggle (as donor/as requester) and filter pills.
 */

type Role = 'donor' | 'requester';
type FilterType = 'All' | 'Pending' | 'Accepted' | 'Verification' | 'Completed' | 'Closed';

export default function ActivityScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [role, setRole] = useState<Role>('donor');
  const [filter, setFilter] = useState<FilterType>('All');

  const donorQuery = useDonorActivity();
  const requesterQuery = useRequesterActivity();

  const isLoading = role === 'donor' ? donorQuery.isLoading : requesterQuery.isLoading;
  const error = role === 'donor' ? donorQuery.error : requesterQuery.error;
  const isRefetching = role === 'donor' ? donorQuery.isRefetching : requesterQuery.isRefetching;
  const activities = useMemo(
    () => role === 'donor' ? (donorQuery.data ?? []) : (requesterQuery.data ?? []),
    [role, donorQuery.data, requesterQuery.data]
  );

  const filters: FilterType[] = ['All', 'Pending', 'Accepted', 'Verification', 'Completed', 'Closed'];

  const filteredActivities = useMemo(() => {
    if (filter === 'All') return activities;
    return activities.filter((a) => a.filterKey === filter);
  }, [activities, filter]);

  const getFilterCount = (f: FilterType) => {
    if (f === 'All') return activities.length;
    return activities.filter((a) => a.filterKey === f).length;
  };

  const getStatusStyle = (statusColor: string) => {
    switch (statusColor) {
      case 'success':
        return { backgroundColor: '#E6F5ED', color: '#2E9D65' };
      case 'warning':
        return { backgroundColor: '#FEF3E6', color: '#D97706' };
      case 'info':
        return { backgroundColor: '#E8EBF0', color: colors.navy };
      case 'neutral':
        return { backgroundColor: '#F1F5F9', color: '#64748B' };
      default:
        return { backgroundColor: '#F1F5F9', color: '#64748B' };
    }
  };

  const handleRefresh = () => {
    if (role === 'donor') {
      donorQuery.refetch();
    } else {
      requesterQuery.refetch();
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <AppText style={styles.headerTitle}>Activity</AppText>
        <Pressable
          style={styles.chatButton}
          onPress={() => router.push('/(activity)/chat' as any)}
          accessibilityRole="button"
          accessibilityLabel="Chats"
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z" />
          </Svg>
        </Pressable>
      </View>

      {/* Role toggle */}
      <View style={styles.segmentContainer}>
        <View style={styles.segmentedControl}>
          <Pressable
            style={[styles.segment, role === 'donor' && styles.segmentActive]}
            onPress={() => setRole('donor')}
            accessibilityRole="button"
          >
            <AppText style={[styles.segmentText, role === 'donor' && styles.segmentTextActive]}>
              As donor
            </AppText>
          </Pressable>
          <Pressable
            style={[styles.segment, role === 'requester' && styles.segmentActive]}
            onPress={() => setRole('requester')}
            accessibilityRole="button"
          >
            <AppText style={[styles.segmentText, role === 'requester' && styles.segmentTextActive]}>
              As requester
            </AppText>
          </Pressable>
        </View>
      </View>

      {/* Filter pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersScrollView}
        contentContainerStyle={styles.filters}
      >
        {filters.map((f) => (
          <Pressable
            key={f}
            style={[styles.filterPill, filter === f && styles.filterPillActive]}
            onPress={() => setFilter(f)}
            accessibilityRole="button"
          >
            <AppText style={[styles.filterPillText, filter === f && styles.filterPillTextActive]}>
              {f} <AppText style={styles.filterCount}>{getFilterCount(f)}</AppText>
            </AppText>
          </Pressable>
        ))}
      </ScrollView>

      {/* Activity list */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={handleRefresh} colors={[colors.primary]} />
        }
      >
        <View style={styles.body}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : error && activities.length === 0 ? (
            <ErrorState
              title="Could not load your activity"
              description={toApiError(error).message}
              onRetry={handleRefresh}
            />
          ) : filteredActivities.length > 0 ? (
            filteredActivities.map((activity) => {
              const statusStyle = getStatusStyle(activity.statusColor);
              return (
                <Pressable
                  key={activity.id}
                  style={styles.activityCard}
                  onPress={() => router.push(activity.href as any)}
                  accessibilityRole="button"
                >
                  <View style={styles.bloodGroupBadgeSmall}>
                    <AppText style={styles.bloodGroupBadgeSmallText}>{activity.bloodGroup}</AppText>
                  </View>
                  <View style={styles.activityContent}>
                    <AppText style={styles.activityTitle} numberOfLines={1}>{activity.title}</AppText>
                    <AppText style={styles.activitySubtitle} numberOfLines={1}>{activity.subtitle}</AppText>
                    <View style={[styles.statusBadge, { backgroundColor: statusStyle.backgroundColor }]}>
                      <AppText style={[styles.statusBadgeText, { color: statusStyle.color }]}>
                        {activity.status}
                      </AppText>
                    </View>
                  </View>
                  <AppText style={styles.timeText}>{activity.time}</AppText>
                </Pressable>
              );
            })
          ) : (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.8}>
                  <Path d="M3 12h4l3-8 4 16 3-8h4" />
                </Svg>
              </View>
              <AppText style={styles.emptyTitle}>Nothing here yet</AppText>
              <AppText style={styles.emptySubtitle}>
                {role === 'donor'
                  ? 'Accept a blood request to see it here.'
                  : 'Create a blood request to see it here.'}
              </AppText>
            </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 20,
    paddingRight: 12,
    paddingTop: 12,
    paddingBottom: 10,
    minHeight: 64,
    backgroundColor: colors.surface,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.navy,
  },
  chatButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  segmentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 4,
    backgroundColor: colors.surface,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 2,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  segmentActive: {
    backgroundColor: colors.surface,
  },
  segmentText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  segmentTextActive: {
    fontWeight: '600',
    color: colors.navy,
  },
  filtersScrollView: {
    maxHeight: 50,
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 12,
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
    color: colors.navy,
  },
  filterPillTextActive: {
    color: colors.surface,
  },
  filterCount: {
    opacity: 0.7,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 10,
  },
  loadingContainer: {
    padding: 48,
    alignItems: 'center',
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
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
  activityContent: {
    flex: 1,
    gap: 4,
  },
  activityTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  activitySubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  statusBadgeText: {
    fontSize: 13,
    fontWeight: '500',
  },
  timeText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  emptyCard: {
    textAlign: 'center',
    padding: 32,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: 8,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
