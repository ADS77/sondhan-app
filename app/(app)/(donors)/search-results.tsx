import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';

import { toApiError } from '@/api/errors';
import { AppText } from '@/components/ui';
import { useDonorSearch } from '@/features/donors/use-donor-search';
import { getInviteNotice } from '@/features/invitations/invitation-rules';
import { useSendInvitations } from '@/features/invitations/use-invitations';
import { formatBloodGroup } from '@/features/profile/blood-group';
import type { BloodGroup } from '@/types/domain';
import { colors } from '@/theme';

/**
 * 11 Search Results Screen
 * Design reference: SearchResults.dc.html
 *
 * Shows list or map view of donor search results with filtering options.
 */

const TOAST_DURATION_MS = 2600;

/** Get initials from name */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/** Calculate approximate distance in km */
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function SearchResultsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{
    bloodGroup: string;
    units: string;
    radiusKm: string;
    isAvailable: string;
    isVerified: string;
    latitude: string;
    longitude: string;
    locationName: string;
    requestId: string; // Optional: If provided, we can send invitations
  }>();

  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [sentRequests, setSentRequests] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // Invitation mutation
  const sendInvitationsMutation = useSendInvitations();

  // Parse search params
  const latitude = parseFloat(params.latitude || '23.7465');
  const longitude = parseFloat(params.longitude || '90.3760');
  const radiusKm = parseInt(params.radiusKm || '10', 10);
  const bloodGroup = params.bloodGroup ? (params.bloodGroup as BloodGroup) : undefined;
  const units = parseInt(params.units || '2', 10);
  const locationName = params.locationName || 'Unknown';

  // Fetch donors from API
  const { data, isLoading, isError, error } = useDonorSearch({
    latitude,
    longitude,
    ...(bloodGroup && { bloodGroup }),
    isAvailable: params.isAvailable === 'true',
    isVerified: params.isVerified === 'true' ? true : undefined,
    maxRadiusKm: radiusKm,
  });

  const donors = data?.donors || [];
  const totalHits = data?.totalHits || 0;

  const showNotice = (message: string, isSuccess: boolean) => {
    setToast({ message, isSuccess });
    setTimeout(() => setToast(null), TOAST_DURATION_MS);
  };

  const handleSendRequest = async (donorId: string) => {
    if (sentRequests.has(donorId)) return;

    // Without a request, the profile lets the user pick or create one
    if (!params.requestId) {
      handleViewProfile(donorId);
      return;
    }

    try {
      const invitations = await sendInvitationsMutation.mutateAsync({
        requestId: params.requestId,
        donorIds: [donorId],
      });
      const notice = getInviteNotice(invitations.length);
      if (notice.sent) setSentRequests((sent) => new Set([...sent, donorId]));
      showNotice(notice.message, notice.sent);
    } catch (sendError: unknown) {
      showNotice(toApiError(sendError).message, false);
    }
  };

  const handleViewProfile = (donorId: string) => {
    router.push({
      pathname: '/(donors)/[id]',
      params: { id: donorId, ...(params.requestId && { requestId: params.requestId }) },
    } as any);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Back to search"
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <View style={styles.headerContent}>
          <AppText style={styles.headerTitle}>
            {bloodGroup ? `${formatBloodGroup(bloodGroup)} donors` : 'Available donors'} near {locationName.split(',')[0]}
          </AppText>
          <AppText style={styles.headerSubtitle}>
            {totalHits} found{bloodGroup ? ` · ${units} ${units === 1 ? 'unit' : 'units'}` : ''} · within {radiusKm} km
          </AppText>
        </View>
        <Pressable
          onPress={() => router.push('/(donors)/filters' as any)}
          style={styles.filterButton}
          accessibilityRole="button"
          accessibilityLabel="Filters"
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="M3 5h18M6 12h12M10 19h4" />
          </Svg>
        </Pressable>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* View toggle and filter pills */}
        <View style={styles.controlsContainer}>
          {/* Segmented control */}
          <View style={styles.segmentedControl}>
            <Pressable
              style={[styles.segment, viewMode === 'list' && styles.segmentSelected]}
              onPress={() => setViewMode('list')}
              accessibilityRole="button"
              accessibilityLabel="List view"
            >
              <AppText style={[styles.segmentText, viewMode === 'list' && styles.segmentTextSelected]}>
                List
              </AppText>
            </Pressable>
            <Pressable
              style={[styles.segment, viewMode === 'map' && styles.segmentSelected]}
              onPress={() => setViewMode('map')}
              accessibilityRole="button"
              accessibilityLabel="Map view"
            >
              <AppText style={[styles.segmentText, viewMode === 'map' && styles.segmentTextSelected]}>
                Map
              </AppText>
            </Pressable>
          </View>

          {/* Filter pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterPillsScroll}>
            <View style={styles.filterPills}>
              <View style={[styles.pill, styles.pillActive]}>
                <AppText style={[styles.pillText, styles.pillTextActive]}>Nearest</AppText>
              </View>
              <View style={styles.pill}>
                <AppText style={styles.pillText}>Available now</AppText>
              </View>
              <View style={styles.pill}>
                <AppText style={styles.pillText}>Verified</AppText>
              </View>
              <Pressable
                style={styles.pill}
                onPress={() => router.push('/(donors)/filters' as any)}
                accessibilityRole="button"
              >
                <AppText style={styles.pillText}>+ More</AppText>
              </Pressable>
            </View>
          </ScrollView>
        </View>

        {/* Body content */}
        <View style={styles.body}>
          {/* Privacy note */}
          <View style={styles.note}>
            <Svg
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke={colors.textSecondary}
              strokeWidth={1.8}
              style={styles.noteIcon}
            >
              <Rect x="5" y="11" width="14" height="10" rx="2" />
              <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </Svg>
            <AppText style={styles.noteText}>
              Distances are approximate. Contact details appear only after a donor accepts your request.
            </AppText>
          </View>

          {/* Map view */}
          {viewMode === 'map' && (
            <View style={styles.mapContainer}>
              {/* Grid background */}
              <View style={styles.mapGrid} />

              {/* User location pin */}
              <View style={styles.userPin} />

              {/* Donor pins */}
              <View style={[styles.donorPin, { left: 70, top: 60 }]}>
                <View style={styles.donorPinCircle}>
                  <View style={styles.bloodGroupBadgeSmall}>
                    <AppText style={styles.bloodGroupBadgeSmallText}>O−</AppText>
                  </View>
                </View>
              </View>

              <View style={[styles.donorPin, { left: 230, top: 170 }]}>
                <View style={styles.donorPinCircle}>
                  <View style={styles.bloodGroupBadgeSmall}>
                    <AppText style={styles.bloodGroupBadgeSmallText}>2</AppText>
                  </View>
                </View>
              </View>

              <View style={[styles.donorPin, { left: 30, top: 200 }]}>
                <View style={styles.donorPinCircle}>
                  <View style={styles.bloodGroupBadgeSmall}>
                    <AppText style={styles.bloodGroupBadgeSmallText}>O−</AppText>
                  </View>
                </View>
              </View>

              {/* Privacy label */}
              <View style={styles.mapLabel}>
                <AppText style={styles.mapLabelText}>Areas shown, never exact homes</AppText>
              </View>
            </View>
          )}

          {/* Loading state */}
          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <AppText style={styles.loadingText}>Searching for donors...</AppText>
            </View>
          )}

          {/* Error state */}
          {isError && (
            <View style={styles.errorContainer}>
              <AppText style={styles.errorText}>
                {error instanceof Error ? error.message : 'Failed to search donors'}
              </AppText>
              <Pressable style={styles.retryButton} onPress={() => router.back()}>
                <AppText style={styles.retryButtonText}>Go back and try again</AppText>
              </Pressable>
            </View>
          )}

          {/* Empty state */}
          {!isLoading && !isError && donors.length === 0 && (
            <View style={styles.emptyContainer}>
              <AppText style={styles.emptyTitle}>No donors found</AppText>
              <AppText style={styles.emptyText}>
                Try expanding your search radius or removing some filters.
              </AppText>
            </View>
          )}

          {/* Donor cards */}
          {donors.map((donor) => {
            const isRequestSent = sentRequests.has(donor.id);
            const donorLocation = donor.location;
            const distance = donorLocation
              ? calculateDistance(latitude, longitude, donorLocation.latitude, donorLocation.longitude)
              : null;
            const area = donorLocation?.city || donorLocation?.district || 'Unknown area';
            const initials = getInitials(donor.name);

            return (
              <View key={donor.id} style={styles.donorCard}>
                {/* Main row: Avatar + Info + Blood Group */}
                <View style={styles.donorCardMain}>
                  {/* Avatar with availability indicator */}
                  <View style={styles.avatarWrapper}>
                    <View style={styles.avatar}>
                      <AppText style={styles.avatarText}>{initials}</AppText>
                    </View>
                    <View style={[styles.availabilityDot, !donor.isAvailable && styles.availabilityDotInactive]} />
                  </View>

                  {/* Info */}
                  <View style={styles.donorInfo}>
                    {/* Name row with blood group */}
                    <View style={styles.nameRow}>
                      <AppText style={styles.donorName} numberOfLines={1}>{donor.name}</AppText>
                      <View style={styles.bloodGroupBadgeSmall}>
                        <AppText style={styles.bloodGroupBadgeSmallText}>
                          {donor.bloodGroup ? formatBloodGroup(donor.bloodGroup) : '?'}
                        </AppText>
                      </View>
                      {donor.isVerified && (
                        <Svg width={16} height={16} viewBox="0 0 24 24" fill="#3B82F6" stroke="#3B82F6" strokeWidth={1.5}>
                          <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
                          <Path d="m9 12 2 2 4-4" stroke="#fff" strokeWidth={2} />
                        </Svg>
                      )}
                    </View>

                    {/* Location + availability */}
                    <AppText style={styles.locationText} numberOfLines={1}>
                      {distance !== null ? `~${distance.toFixed(1)} km` : ''} · {area} · {donor.isAvailable ? 'Available' : 'Unavailable'}
                    </AppText>
                  </View>
                </View>

                {/* Action buttons */}
                <View style={styles.donorCardBottom}>
                  <Pressable
                    style={styles.secondaryButton}
                    onPress={() => handleViewProfile(donor.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`View ${donor.name}'s profile`}
                  >
                    <AppText style={styles.secondaryButtonText}>View profile</AppText>
                  </Pressable>
                  <Pressable
                    style={[styles.primaryButton, (isRequestSent || sendInvitationsMutation.isPending) && styles.primaryButtonDisabled]}
                    onPress={() => handleSendRequest(donor.id)}
                    accessibilityRole="button"
                    accessibilityLabel={
                      isRequestSent ? 'Request already sent' : `Send request to ${donor.name}`
                    }
                    disabled={isRequestSent || sendInvitationsMutation.isPending}
                  >
                    {sendInvitationsMutation.isPending && !isRequestSent ? (
                      <ActivityIndicator size="small" color={colors.textSecondary} />
                    ) : (
                      <AppText
                        style={[styles.primaryButtonText, isRequestSent && styles.primaryButtonTextDisabled]}
                      >
                        {isRequestSent ? 'Sent' : params.requestId ? 'Invite' : 'Send request'}
                      </AppText>
                    )}
                  </Pressable>
                </View>
              </View>
            );
          })}

          {/* Widen search button */}
          <Pressable
            style={styles.widenSearchButton}
            onPress={() => router.back()}
            accessibilityRole="button"
          >
            <AppText style={styles.widenSearchText}>Can&apos;t find a match? Widen your search</AppText>
          </Pressable>
        </View>
      </ScrollView>

      {/* Toast notification */}
      {toast && (
        <View style={styles.toast} accessibilityLiveRegion="polite">
          {toast.isSuccess && (
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#7FD6A8" strokeWidth={2.4}>
              <Path d="M5 12l5 5L20 7" />
            </Svg>
          )}
          <AppText style={styles.toastText}>{toast.message}</AppText>
        </View>
      )}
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
  headerContent: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.navy,
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  scrollView: {
    flex: 1,
  },
  controlsContainer: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 0,
    gap: 12,
    backgroundColor: colors.surface,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 2,
    height: 40,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  segmentSelected: {
    backgroundColor: colors.surface,
    shadowColor: 'rgba(15,23,42,0.08)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 1,
  },
  segmentText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  segmentTextSelected: {
    color: colors.navy,
    fontWeight: '600',
  },
  filterPillsScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  filterPills: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 12,
  },
  pill: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 999,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: {
    backgroundColor: colors.navy,
  },
  pillText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.navy,
  },
  pillTextActive: {
    color: colors.surface,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 20,
    gap: 12,
  },
  note: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  noteIcon: {
    marginTop: 2,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  mapContainer: {
    height: 300,
    borderRadius: 18,
    backgroundColor: '#EEF2F6',
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  mapGrid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#EEF2F6',
  },
  userPin: {
    position: 'absolute',
    left: 160,
    top: 130,
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: colors.navy,
    borderWidth: 4,
    borderColor: colors.surface,
    shadowColor: 'rgba(23,43,77,0.15)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
  },
  donorPin: {
    position: 'absolute',
  },
  donorPinCircle: {
    width: 70,
    height: 70,
    borderRadius: 999,
    backgroundColor: 'rgba(214,40,57,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeSmall: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeSmallText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: colors.surface,
  },
  mapLabel: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.surface,
    shadowColor: 'rgba(15,23,42,0.08)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 2,
  },
  mapLabelText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.navy,
  },
  donorCard: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  donorCardMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: colors.surface,
  },
  availabilityDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: '#2E9D65',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  availabilityDotInactive: {
    backgroundColor: '#94A3B8',
  },
  donorInfo: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  donorName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
    flexShrink: 1,
  },
  locationText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  donorCardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  secondaryButton: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  primaryButton: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonDisabled: {
    backgroundColor: colors.background,
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
  primaryButtonTextDisabled: {
    color: colors.textSecondary,
  },
  widenSearchButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  widenSearchText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  toast: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.navy,
    shadowColor: 'rgba(15,23,42,0.2)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 8,
  },
  toastText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: colors.surface,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  errorContainer: {
    padding: 24,
    alignItems: 'center',
    gap: 16,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  errorText: {
    fontSize: 15,
    color: colors.primary,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.navy,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.navy,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
