import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { useDonorSearch } from '@/features/donors/use-donor-search';
import { formatBloodGroup } from '@/features/profile/blood-group';
import type { BloodGroup } from '@/types/domain';
import { colors } from '@/theme';

/**
 * 11 Search Results Screen
 * Design reference: SearchResults.dc.html
 *
 * Shows list or map view of donor search results with filtering options.
 */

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
  }>();

  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [sentRequests, setSentRequests] = useState<Set<string>>(new Set());
  const [showToast, setShowToast] = useState(false);

  // Parse search params
  const latitude = parseFloat(params.latitude || '23.7465');
  const longitude = parseFloat(params.longitude || '90.3760');
  const radiusKm = parseInt(params.radiusKm || '10', 10);
  const bloodGroup = (params.bloodGroup || 'O_NEGATIVE') as BloodGroup;
  const units = parseInt(params.units || '2', 10);
  const locationName = params.locationName || 'Unknown';

  // Fetch donors from API
  const { data, isLoading, isError, error } = useDonorSearch({
    latitude,
    longitude,
    bloodGroup,
    isAvailable: params.isAvailable === 'true',
    isVerified: params.isVerified === 'true',
    maxRadiusKm: radiusKm,
  });

  const donors = data?.donors || [];
  const totalHits = data?.totalHits || 0;

  const handleSendRequest = (donorId: string) => {
    if (sentRequests.has(donorId)) return;

    // TODO: Call invitationsApi.sendInvitations() when request exists
    setSentRequests(new Set([...sentRequests, donorId]));
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2600);
  };

  const handleViewProfile = (donorId: string) => {
    router.push(`/(donors)/${donorId}` as any);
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
            {formatBloodGroup(bloodGroup)} donors near {locationName.split(',')[0]}
          </AppText>
          <AppText style={styles.headerSubtitle}>
            {totalHits} found · {units} {units === 1 ? 'unit' : 'units'} · within {radiusKm} km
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
                {/* Top row */}
                <View style={styles.donorCardTop}>
                  {/* Avatar */}
                  <View style={styles.avatar}>
                    <AppText style={styles.avatarText}>{initials}</AppText>
                  </View>

                  {/* Info */}
                  <View style={styles.donorInfo}>
                    {/* Name and verified badge */}
                    <View style={styles.nameRow}>
                      <AppText style={styles.donorName}>{donor.name}</AppText>
                      {donor.isVerified && (
                        <View style={styles.verifiedBadge}>
                          <Svg width={14} height={14} viewBox="0 0 24 24" fill="#fff" stroke="#fff" strokeWidth={1.8}>
                            <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
                            <Path d="m9 12 2 2 4-4" />
                          </Svg>
                          <AppText style={styles.verifiedText}>Verified</AppText>
                        </View>
                      )}
                    </View>

                    {/* Distance and area */}
                    <AppText style={styles.locationText}>
                      {distance !== null ? `~${distance.toFixed(1)} km` : 'Unknown'} · {area}
                    </AppText>

                    {/* Badges row */}
                    <View style={styles.badgesRow}>
                      <View
                        style={[
                          styles.availabilityBadge,
                          donor.isAvailable ? styles.availabilityBadgeGreen : styles.availabilityBadgeYellow,
                        ]}
                      >
                        <AppText
                          style={[
                            styles.availabilityBadgeText,
                            donor.isAvailable
                              ? styles.availabilityBadgeTextGreen
                              : styles.availabilityBadgeTextYellow,
                          ]}
                        >
                          {donor.isAvailable ? 'Available now' : 'Not available'}
                        </AppText>
                      </View>
                      {donor.lastDonationDate && (
                        <View style={styles.donationsBadge}>
                          <AppText style={styles.donationsBadgeText}>
                            Last donated {new Date(donor.lastDonationDate).toLocaleDateString()}
                          </AppText>
                        </View>
                      )}
                    </View>
                  </View>

                  {/* Blood group badge */}
                  <View style={styles.bloodGroupBadge}>
                    <AppText style={styles.bloodGroupBadgeText}>
                      {donor.bloodGroup ? formatBloodGroup(donor.bloodGroup) : '?'}
                    </AppText>
                  </View>
                </View>

                {/* Bottom row */}
                <View style={styles.donorCardBottom}>
                  <AppText style={styles.activeStatus}>
                    {donor.updatedAt
                      ? `Active ${new Date(donor.updatedAt).toLocaleDateString()}`
                      : 'Recently active'}
                  </AppText>
                  <View style={styles.actionButtons}>
                    <Pressable
                      style={styles.secondaryButton}
                      onPress={() => handleViewProfile(donor.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`View ${donor.name}'s profile`}
                    >
                      <AppText style={styles.secondaryButtonText}>View profile</AppText>
                    </Pressable>
                    <Pressable
                      style={[styles.primaryButton, isRequestSent && styles.primaryButtonDisabled]}
                      onPress={() => handleSendRequest(donor.id)}
                      accessibilityRole="button"
                      accessibilityLabel={
                        isRequestSent ? 'Request already sent' : `Send request to ${donor.name}`
                      }
                      disabled={isRequestSent}
                    >
                      <AppText
                        style={[styles.primaryButtonText, isRequestSent && styles.primaryButtonTextDisabled]}
                      >
                        {isRequestSent ? 'Request sent' : 'Send request'}
                      </AppText>
                    </Pressable>
                  </View>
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
            <AppText style={styles.widenSearchText}>Can't find a match? Widen your search</AppText>
          </Pressable>
        </View>
      </ScrollView>

      {/* Toast notification */}
      {showToast && (
        <View style={styles.toast}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#7FD6A8" strokeWidth={2.4}>
            <Path d="M5 12l5 5L20 7" />
          </Svg>
          <AppText style={styles.toastText}>Request sent. We'll notify you when they reply.</AppText>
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
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: 'rgba(15,23,42,0.03)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 1,
    gap: 14,
  },
  donorCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarAnonymous: {
    backgroundColor: '#6B7280',
  },
  avatarText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: colors.surface,
  },
  donorInfo: {
    flex: 1,
    gap: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  donorName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: '#3B82F6',
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.surface,
  },
  locationText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  availabilityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  availabilityBadgeGreen: {
    backgroundColor: '#E6F5ED',
  },
  availabilityBadgeYellow: {
    backgroundColor: '#FEF3E6',
  },
  availabilityBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  availabilityBadgeTextGreen: {
    color: '#2E9D65',
  },
  availabilityBadgeTextYellow: {
    color: '#D97706',
  },
  donationsBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.background,
  },
  donationsBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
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
  donorCardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  activeStatus: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  secondaryButton: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 10,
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
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 10,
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
