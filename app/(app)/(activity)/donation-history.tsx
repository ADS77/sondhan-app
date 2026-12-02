import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AppText, ErrorState, ScreenContainer } from '@/components/ui';
import { useMyDonationHistory, type Donation, type DonationStatus } from '@/features/donations/use-donations';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { colors } from '@/theme';

/**
 * 26 Donation History Screen
 * Design reference: DonationHistory.dc.html
 *
 * Shows donor's donation history with stats, filters, and confirmation status.
 */

type FilterType = 'All' | 'Verified' | 'Pending' | 'Disputed';

/** Map API status to filter type */
function getFilterKey(status: DonationStatus): FilterType {
  switch (status) {
    case 'FULFILLED':
      return 'Verified';
    case 'PENDING_APPROVAL':
      return 'Pending';
    case 'DISPUTED':
    case 'REJECTED':
      return 'Disputed';
    default:
      return 'Pending';
  }
}

/** Format date for display */
function formatDate(isoString: string | null | undefined): { day: string; month: string } {
  if (!isoString) return { day: '--', month: '---' };
  const date = new Date(isoString);
  return {
    day: date.getDate().toString().padStart(2, '0'),
    month: date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
  };
}

/** Get status display info */
function getStatusInfo(status: DonationStatus): {
  label: string;
  type: 'verified' | 'pending' | 'disputed';
  iconColor: string;
} {
  switch (status) {
    case 'FULFILLED':
      return { label: 'Verified', type: 'verified', iconColor: '#2E9D65' };
    case 'PENDING_APPROVAL':
      return { label: 'Pending verification', type: 'pending', iconColor: '#94A3B8' };
    case 'DISPUTED':
      return { label: 'Disputed', type: 'disputed', iconColor: '#B01E2E' };
    case 'REJECTED':
      return { label: 'Rejected', type: 'disputed', iconColor: '#B01E2E' };
    default:
      return { label: 'Unknown', type: 'pending', iconColor: '#94A3B8' };
  }
}

export default function DonationHistoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('All');

  const { data: donations = [], isLoading, error, refetch } = useMyDonationHistory();

  const filters: FilterType[] = ['All', 'Verified', 'Pending', 'Disputed'];

  const filteredRecords =
    selectedFilter === 'All'
      ? donations
      : donations.filter((d) => getFilterKey(d.status) === selectedFilter);

  const totalCount = donations.length;
  const verifiedCount = donations.filter((d) => d.status === 'FULFILLED').length;
  const pendingCount = donations.filter((d) => d.status === 'PENDING_APPROVAL').length;

  if (error) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Failed to load history"
          description="Could not load your donation history. Please try again."
          onRetry={() => void refetch()}
        />
      </ScreenContainer>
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
        <AppText style={styles.headerTitle}>Donation history</AppText>
        <Pressable style={styles.addButton} accessibilityRole="button" accessibilityLabel="Add past donation">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="M12 5v14M5 12h14" />
          </Svg>
        </Pressable>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Stats grid */}
          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <AppText style={styles.statNumber}>{totalCount}</AppText>
              <AppText style={styles.statLabel}>Total</AppText>
            </View>
            <View style={[styles.statItem, styles.statItemBordered]}>
              <AppText style={[styles.statNumber, { color: '#1E7A4C' }]}>{verifiedCount}</AppText>
              <AppText style={styles.statLabel}>Verified</AppText>
            </View>
            <View style={styles.statItem}>
              <AppText style={[styles.statNumber, { color: '#8A5A06' }]}>{pendingCount}</AppText>
              <AppText style={styles.statLabel}>Pending</AppText>
            </View>
          </View>

          {/* Filter pills */}
          <View style={styles.filterPills}>
            {filters.map((filter) => (
              <Pressable
                key={filter}
                style={[styles.filterPill, selectedFilter === filter && styles.filterPillActive]}
                onPress={() => setSelectedFilter(filter)}
                accessibilityRole="button"
              >
                <AppText style={[styles.filterPillText, selectedFilter === filter && styles.filterPillTextActive]}>
                  {filter}
                </AppText>
              </Pressable>
            ))}
          </View>

          {/* Loading state */}
          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <AppText style={styles.loadingText}>Loading history...</AppText>
            </View>
          )}

          {/* Donation records */}
          {!isLoading && filteredRecords.map((donation) => {
            const { day, month } = formatDate(donation.donatedAt || donation.createdAt);
            const statusInfo = getStatusInfo(donation.status);
            const confirmationText = donation.status === 'PENDING_APPROVAL'
              ? `Waiting for ${donation.requesterName || 'requester'} to confirm`
              : donation.status === 'FULFILLED'
                ? `Confirmed${donation.completedAt ? ` on ${new Date(donation.completedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}` : ''}`
                : donation.status === 'DISPUTED'
                  ? 'Disputed by requester'
                  : 'Unknown status';

            return (
              <View key={donation.id} style={styles.recordCard}>
                <View style={styles.recordHeader}>
                  <View style={styles.dateBadge}>
                    <AppText style={styles.dateBadgeDay}>{day}</AppText>
                    <AppText style={styles.dateBadgeMonth}>{month}</AppText>
                  </View>
                  <View style={styles.recordContent}>
                    <AppText style={styles.recordHospital}>
                      {donation.hospitalName || 'Unknown hospital'}
                    </AppText>
                    <AppText style={styles.recordDetails}>
                      {donation.requestId.slice(0, 15)} · {formatBloodGroup(donation.bloodGroup)} · {donation.units || 1} unit{(donation.units || 1) > 1 ? 's' : ''}
                    </AppText>
                    <View
                      style={[
                        styles.statusBadge,
                        statusInfo.type === 'verified'
                          ? styles.statusBadgeVerified
                          : statusInfo.type === 'disputed'
                            ? styles.statusBadgeDisputed
                            : styles.statusBadgePending,
                      ]}
                    >
                      <AppText
                        style={[
                          styles.statusBadgeText,
                          statusInfo.type === 'verified'
                            ? styles.statusBadgeTextVerified
                            : statusInfo.type === 'disputed'
                              ? styles.statusBadgeTextDisputed
                              : styles.statusBadgeTextPending,
                        ]}
                      >
                        {statusInfo.label}
                      </AppText>
                    </View>
                  </View>
                </View>

                <View style={styles.confirmationRow}>
                  <Svg
                    width={16}
                    height={16}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={statusInfo.iconColor}
                    strokeWidth={2.4}
                  >
                    <Path d="M5 12l5 5L20 7" />
                  </Svg>
                  <AppText style={styles.confirmationText}>{confirmationText}</AppText>
                </View>

                {donation.note && <AppText style={styles.noteText}>Your note: "{donation.note}"</AppText>}
              </View>
            );
          })}

          {/* Empty state */}
          {!isLoading && filteredRecords.length === 0 && (
            <View style={styles.emptyState}>
              <AppText style={styles.emptyStateTitle}>
                {selectedFilter === 'All'
                  ? 'No donations yet'
                  : selectedFilter === 'Disputed'
                    ? 'No disputed donations'
                    : `No ${selectedFilter.toLowerCase()} donations`}
              </AppText>
              <AppText style={styles.emptyStateSubtitle}>
                {selectedFilter === 'All'
                  ? 'Your donation history will appear here.'
                  : selectedFilter === 'Disputed'
                    ? 'Good news — everything is settled.'
                    : `No ${selectedFilter.toLowerCase()} donations to show.`}
              </AppText>
            </View>
          )}

          {/* Footer note */}
          <AppText style={styles.footerNote}>
            Only requester-confirmed donations count toward verified stats. Sondhan records are not medical records.
          </AppText>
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
    paddingHorizontal: 12,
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
    fontSize: 17,
    fontWeight: '600',
    color: colors.navy,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 32,
    gap: 14,
  },
  statsCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statItemBordered: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#E5E7EB',
  },
  statNumber: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 24,
    color: colors.navy,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  filterPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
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
  recordCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  dateBadge: {
    width: 52,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  dateBadgeDay: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    color: colors.navy,
  },
  dateBadgeMonth: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  recordContent: {
    flex: 1,
    gap: 4,
  },
  recordHospital: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  recordDetails: {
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
  statusBadgeVerified: {
    backgroundColor: '#E6F5ED',
  },
  statusBadgePending: {
    backgroundColor: '#FEF3E6',
  },
  statusBadgeDisputed: {
    backgroundColor: '#FEE2E2',
  },
  statusBadgeText: {
    fontSize: 13,
    fontWeight: '500',
  },
  statusBadgeTextVerified: {
    color: '#2E9D65',
  },
  statusBadgeTextPending: {
    color: '#D97706',
  },
  statusBadgeTextDisputed: {
    color: '#B01E2E',
  },
  confirmationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  confirmationText: {
    flex: 1,
    fontSize: 12,
    color: '#1F2937',
  },
  noteText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  emptyState: {
    padding: 28,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  footerNote: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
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
});
