import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AppText, ErrorState, ScreenContainer, SecondaryButton } from '@/components/ui';
import { useDonorStats, useMyDonationHistory } from '@/features/donations/use-donations';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

/**
 * 26 Donation History Screen
 * Design reference: DonationHistory.dc.html
 *
 * Shows the donor's confirmed donations. The backend records a donation only once
 * the requester approves it, so there are no pending or disputed entries here.
 */

/** Format date for display */
function formatDate(epochMs: number): { day: string; month: string } {
  const date = new Date(epochMs);
  return {
    day: date.getDate().toString().padStart(2, '0'),
    month: date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
  };
}

export default function DonationHistoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const userId = useSessionStore((s) => s.profile?.id);

  const { data: donations = [], isLoading, error, refetch } = useMyDonationHistory();
  const { data: stats } = useDonorStats(userId ?? '');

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
              <AppText style={styles.statNumber}>{stats ? stats.totalDonations : '–'}</AppText>
              <AppText style={styles.statLabel}>Verified donations</AppText>
            </View>
            <View style={[styles.statItem, styles.statItemDivided]}>
              <AppText style={styles.statNumber}>
                {stats?.ratingCount && stats.averageRating ? stats.averageRating.toFixed(1) : '–'}
              </AppText>
              <AppText style={styles.statLabel}>Average rating</AppText>
            </View>
          </View>

          {/* Loading state */}
          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <AppText style={styles.loadingText}>Loading history...</AppText>
            </View>
          )}

          {/* Donation records */}
          {donations.map((donation) => {
            const { day, month } = formatDate(donation.donatedAtEpochMs);

            return (
              <View key={donation.id} style={styles.recordCard}>
                <View style={styles.recordHeader}>
                  <View style={styles.dateBadge}>
                    <AppText style={styles.dateBadgeDay}>{day}</AppText>
                    <AppText style={styles.dateBadgeMonth}>{month}</AppText>
                  </View>
                  <View style={styles.recordContent}>
                    <AppText style={styles.recordTitle}>
                      {formatBloodGroup(donation.bloodGroup)} donation
                    </AppText>
                    <AppText style={styles.recordDetails}>Request {donation.requestId.slice(0, 8)}</AppText>
                    <View style={[styles.statusBadge, styles.statusBadgeVerified]}>
                      <AppText style={[styles.statusBadgeText, styles.statusBadgeTextVerified]}>Verified</AppText>
                    </View>
                  </View>
                </View>

                {!!donation.rating && (
                  <AppText style={styles.recordDetails}>Rated {donation.rating} of 5 by the requester</AppText>
                )}
                {donation.review && <AppText style={styles.noteText}>&quot;{donation.review}&quot;</AppText>}
                {donation.canRate && (
                  <SecondaryButton
                    label="Rate the requester"
                    onPress={() =>
                      router.push({ pathname: '/(activity)/rate-requester', params: { donationId: donation.id } } as any)
                    }
                  />
                )}
              </View>
            );
          })}

          {/* Empty state */}
          {!isLoading && donations.length === 0 && (
            <View style={styles.emptyState}>
              <AppText style={styles.emptyStateTitle}>No donations yet</AppText>
              <AppText style={styles.emptyStateSubtitle}>
                Donations appear here once the requester confirms them.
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
  statItemDivided: {
    borderLeftWidth: 1,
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
  recordTitle: {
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
  statusBadgeText: {
    fontSize: 13,
    fontWeight: '500',
  },
  statusBadgeTextVerified: {
    color: '#2E9D65',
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
