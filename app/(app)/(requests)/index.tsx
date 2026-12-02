import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AppText, ErrorState } from '@/components/ui';
import { useMyRequests, type BloodRequestView } from '@/features/requests/use-blood-requests';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { colors } from '@/theme';

/**
 * 15 My Requests Screen
 * Design reference: MyRequests.dc.html
 *
 * Shows user's blood requests with tabs for Active and Past.
 */

type TabType = 'Active' | 'Past';

/** Check if a request is active (pending, accepted, or pending_approval) */
function isActiveRequest(status: string): boolean {
  return ['PENDING', 'ACCEPTED', 'PENDING_APPROVAL'].includes(status);
}

/** Get status display info */
function getStatusInfo(request: BloodRequestView): {
  label: string;
  color: 'green' | 'yellow' | 'navy' | 'gray';
  meta: string;
} {
  switch (request.status) {
    case 'PENDING':
      return {
        label: 'Searching for donors',
        color: 'navy',
        meta: 'Waiting for donor',
      };
    case 'ACCEPTED':
      return {
        label: 'Donor accepted',
        color: 'green',
        meta: request.chatAvailable ? 'Chat available' : 'Donor confirmed',
      };
    case 'PENDING_APPROVAL':
      return {
        label: 'Awaiting your confirmation',
        color: 'yellow',
        meta: 'Action needed',
      };
    case 'FULFILLED':
      return {
        label: 'Verified completed',
        color: 'green',
        meta: 'Donation verified',
      };
    case 'CANCELLED':
      return {
        label: 'Cancelled',
        color: 'gray',
        meta: 'by you',
      };
    case 'EXPIRED':
      return {
        label: 'Expired',
        color: 'gray',
        meta: 'No match',
      };
    case 'DISPUTED':
      return {
        label: 'Disputed',
        color: 'gray',
        meta: 'Under review',
      };
    default:
      return {
        label: request.status,
        color: 'gray',
        meta: '',
      };
  }
}

/** Format urgency for display */
function formatUrgency(urgency: string): string {
  switch (urgency) {
    case 'CRITICAL':
      return 'Emergency';
    case 'URGENT':
      return 'Urgent';
    case 'ROUTINE':
      return 'Scheduled';
    default:
      return urgency;
  }
}

/** Format date for display */
function formatDate(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return `today ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
  } else if (diffDays === 1) {
    return 'yesterday';
  } else if (diffDays < 7) {
    return `${diffDays} days ago`;
  } else {
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}

export default function MyRequestsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState<TabType>('Active');

  const { data, isLoading, error, refetch, isRefetching } = useMyRequests();

  const requests = data?.data ?? [];

  // Split requests into active and past
  const activeRequests = requests.filter((r) => isActiveRequest(r.status));
  const pastRequests = requests.filter((r) => !isActiveRequest(r.status));

  const tabs = [
    { label: 'Active' as const, count: activeRequests.length },
    { label: 'Past' as const, count: pastRequests.length },
  ];

  const currentItems = selectedTab === 'Active' ? activeRequests : pastRequests;

  const getStatusBadgeStyle = (color: string) => {
    switch (color) {
      case 'green':
        return { backgroundColor: '#E6F5ED', color: '#2E9D65' };
      case 'yellow':
        return { backgroundColor: '#FEF3E6', color: '#D97706' };
      case 'navy':
        return { backgroundColor: '#E8EBF0', color: colors.navy };
      case 'gray':
        return { backgroundColor: '#F1F5F9', color: '#64748B' };
      default:
        return { backgroundColor: '#F1F5F9', color: '#64748B' };
    }
  };

  if (error) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ErrorState
          title="Failed to load requests"
          description="Could not load your blood requests. Please try again."
          onRetry={() => void refetch()}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <AppText style={styles.headerTitle}>My requests</AppText>
        <Pressable
          style={styles.newButton}
          onPress={() => router.push('/(requests)/create' as any)}
          accessibilityRole="button"
        >
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
            <Path d="M12 5v14M5 12h14" />
          </Svg>
          <AppText style={styles.newButtonText}>New</AppText>
        </Pressable>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {tabs.map((tab) => (
          <Pressable
            key={tab.label}
            style={[styles.tab, selectedTab === tab.label && styles.tabSelected]}
            onPress={() => setSelectedTab(tab.label)}
            accessibilityRole="tab"
            accessibilityState={{ selected: selectedTab === tab.label }}
          >
            <AppText style={[styles.tabText, selectedTab === tab.label && styles.tabTextSelected]}>
              {tab.label}
            </AppText>
            <View style={[styles.tabBadge, selectedTab === tab.label && styles.tabBadgeSelected]}>
              <AppText style={[styles.tabBadgeText, selectedTab === tab.label && styles.tabBadgeTextSelected]}>
                {tab.count}
              </AppText>
            </View>
          </Pressable>
        ))}
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} />
        }
      >
        <View style={styles.body}>
          {/* Loading state */}
          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <AppText style={styles.loadingText}>Loading requests...</AppText>
            </View>
          )}

          {/* Empty state */}
          {!isLoading && currentItems.length === 0 && (
            <View style={styles.emptyState}>
              <AppText style={styles.emptyStateTitle}>
                {selectedTab === 'Active' ? 'No active requests' : 'No past requests'}
              </AppText>
              <AppText style={styles.emptyStateSubtitle}>
                {selectedTab === 'Active'
                  ? 'Create a new blood request to find donors.'
                  : 'Your completed and expired requests will appear here.'}
              </AppText>
            </View>
          )}

          {/* Request list */}
          {!isLoading && currentItems.map((request) => {
            const statusInfo = getStatusInfo(request);
            const statusStyle = getStatusBadgeStyle(statusInfo.color);
            const bloodGroup = formatBloodGroup(request.bloodGroup);

            return (
              <Pressable
                key={request.id}
                style={styles.requestCard}
                onPress={() => router.push(`/(requests)/${request.id}` as any)}
                accessibilityRole="button"
              >
                {/* Top row */}
                <View style={styles.requestCardTop}>
                  <View style={styles.bloodGroupBadge}>
                    <AppText style={styles.bloodGroupBadgeText}>{bloodGroup}</AppText>
                  </View>
                  <View style={styles.requestCardContent}>
                    <AppText style={styles.requestTitle}>
                      {request.requiredQuantity} unit{request.requiredQuantity > 1 ? 's' : ''} · {request.location.city}
                    </AppText>
                    <AppText style={styles.requestSubtitle}>
                      {request.id.slice(0, 15)} · {formatUrgency(request.urgency)} · {formatDate(request.requestTime)}
                    </AppText>
                  </View>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.8}>
                    <Path d="m9 18 6-6-6-6" />
                  </Svg>
                </View>

                {/* Bottom row */}
                <View style={styles.requestCardBottom}>
                  <View style={[styles.statusBadge, { backgroundColor: statusStyle.backgroundColor }]}>
                    <AppText style={[styles.statusBadgeText, { color: statusStyle.color }]}>
                      {statusInfo.label}
                    </AppText>
                  </View>
                  <AppText style={styles.metaText}>{statusInfo.meta}</AppText>
                </View>
              </Pressable>
            );
          })}

          {/* Footer note */}
          {!isLoading && currentItems.length > 0 && (
            <AppText style={styles.footerNote}>
              Requests expire automatically 24 h after the needed time.
            </AppText>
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
    paddingHorizontal: 20,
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
  newButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primary,
  },
  newButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabSelected: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  tabTextSelected: {
    fontWeight: '600',
    color: colors.navy,
  },
  tabBadge: {
    minWidth: 24,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 999,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadgeSelected: {
    backgroundColor: '#FDECEE',
  },
  tabBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  tabBadgeTextSelected: {
    color: colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 12,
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
  requestCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  requestCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bloodGroupBadge: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeText: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 16,
    color: colors.surface,
  },
  requestCardContent: {
    flex: 1,
    gap: 2,
  },
  requestTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  requestSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  requestCardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontSize: 13,
    fontWeight: '500',
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
  },
  footerNote: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
  },
});
