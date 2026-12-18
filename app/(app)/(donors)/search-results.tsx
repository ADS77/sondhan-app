import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';

import type { DonorSearchDocument } from '@/api/donors-api';
import { toApiError } from '@/api/errors';
import { AppText, ErrorState } from '@/components/ui';
import { describeDonorRecord } from '@/features/donors/donor-filters';
import { getDonorInitials } from '@/features/donors/donor-name';
import { DEFAULT_RADIUS_KM, toSearchRequest, type DonorSearchParams } from '@/features/donors/search-params';
import { useDonorSearch } from '@/features/donors/use-donor-search';
import { calculateDistance } from '@/features/home/use-home-data';
import { getInviteNotice } from '@/features/invitations/invitation-rules';
import { useSendInvitations } from '@/features/invitations/use-invitations';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { colors } from '@/theme';

/**
 * 11 Search Results Screen
 * Design reference: SearchResults.dc.html
 *
 * Donors around a place, nearest first.
 */

const TOAST_DURATION_MS = 2600;

export default function SearchResultsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<DonorSearchParams>();

  const [sentRequests, setSentRequests] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{ message: string; isSuccess: boolean } | null>(null);

  // Invitation mutation
  const sendInvitationsMutation = useSendInvitations();

  const request = toSearchRequest(params);
  const { data, isLoading, isLoadingError, error, refetch } = useDonorSearch(request);

  const bloodGroup = request?.bloodGroup;
  const radiusKm = request?.maxRadiusKm ?? DEFAULT_RADIUS_KM;
  const locationName = params.locationName || 'you';
  const donors = data?.donors || [];
  const totalHits = data?.totalHits || 0;
  const compatibleDonors = data?.compatibleDonors ?? [];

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

  const renderDonorCard = (donor: DonorSearchDocument) => {
    const isRequestSent = sentRequests.has(donor.id);
    const donorLocation = donor.location;
    const distance = donorLocation && request
      ? calculateDistance(request.latitude, request.longitude, donorLocation.latitude, donorLocation.longitude)
      : null;
    const area = donorLocation?.city || donorLocation?.district || 'Unknown area';
    const initials = getDonorInitials(donor.name);
    const record = describeDonorRecord(donor);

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
              {distance !== null ? `~${distance.toFixed(1)} km · ` : ''}{area} · {donor.isAvailable ? 'Available' : 'Unavailable'}
            </AppText>
            {record !== '' && (
              <AppText style={styles.locationText} numberOfLines={1}>
                {record}
              </AppText>
            )}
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
            {data ? `${totalHits} found · ` : ''}
            {compatibleDonors.length > 0 ? `${compatibleDonors.length} compatible · ` : ''}within {radiusKm} km
          </AppText>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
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

          {/* Loading state */}
          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <AppText style={styles.loadingText}>Searching for donors...</AppText>
            </View>
          )}

          {isLoadingError && (
            <ErrorState
              title="Could not search for donors"
              description={toApiError(error).message}
              onRetry={() => void refetch()}
            />
          )}

          {!request && (
            <ErrorState
              title="Where should we search?"
              description="Choose a town or use your location."
              onRetry={() => router.replace('/(donors)' as any)}
              retryLabel="Choose a place"
            />
          )}

          {/* Empty state */}
          {data && donors.length === 0 && compatibleDonors.length === 0 && (
            <View style={styles.emptyContainer}>
              <AppText style={styles.emptyTitle}>No donors found</AppText>
              <AppText style={styles.emptyText}>
                Try expanding your search radius or removing some filters.
              </AppText>
            </View>
          )}

          {/* Donor cards */}
          {donors.map(renderDonorCard)}

          {compatibleDonors.length > 0 && (
            <View style={styles.compatibleHeading}>
              <AppText style={styles.compatibleTitle}>
                {bloodGroup ? `Other groups that can give to ${formatBloodGroup(bloodGroup)}` : 'Other compatible donors'}
              </AppText>
              <AppText style={styles.noteText}>
                {donors.length === 0 ? 'Nobody of the group itself was found, ' : 'Only a few of the group itself were found, '}
                so these donors are shown too. A patient can safely receive their blood.
              </AppText>
            </View>
          )}
          {compatibleDonors.map(renderDonorCard)}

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
  scrollView: {
    flex: 1,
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
  compatibleHeading: {
    gap: 4,
    paddingTop: 8,
  },
  compatibleTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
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
