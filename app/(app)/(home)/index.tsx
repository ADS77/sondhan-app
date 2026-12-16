import { router } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { getRequestPlace } from '@/features/requests/request-details';
import { AppText, FAB } from '@/components/ui';
import { formatBloodGroup } from '@/features/profile/blood-group';
import {
  useHomeDashboard,
  useActiveRequests,
  calculateDistance,
  formatDistance,
} from '@/features/home/use-home-data';
import { useIncomingInvitations } from '@/features/invitations/use-invitations';
import { useUnreadCount } from '@/features/notifications/use-notifications';
import { useSessionStore } from '@/stores/session-store';
import { colors, components, radii, spacing, typography } from '@/theme';

/**
 * 07 Home Screen
 * Design reference: Home.dc.html
 *
 * Main dashboard with availability, quick actions, donor search, and active requests.
 */

const URGENCY_LABELS: Record<string, string> = {
  CRITICAL: 'Urgent',
  URGENT: 'Within 24h',
  ROUTINE: 'Scheduled',
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Searching for donors',
  ACCEPTED: 'Donor accepted',
  PENDING_APPROVAL: 'Pending approval',
  FULFILLED: 'Fulfilled',
  DISPUTED: 'Disputed',
  EXPIRED: 'Expired',
  CANCELLED: 'Cancelled',
};

const PATIENTS_PER_DONATION = 3;

function SectionError({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <Pressable style={styles.emptyCard} onPress={onRetry} accessibilityRole="button">
      <AppText style={styles.emptyText}>{text}. Tap to try again.</AppText>
    </Pressable>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const profile = useSessionStore((state) => state.profile);
  const { data: unreadCount = 0 } = useUnreadCount(true);

  // Data hooks - single API call for dashboard data (donors + stats)
  const { data: dashboardData, isLoading: loadingDashboard, isLoadingError: dashboardFailed, refetch: refetchDashboard } = useHomeDashboard();
  const { data: activeRequests = [], isLoading: loadingRequests, isLoadingError: requestsFailed, refetch: refetchRequests } = useActiveRequests();
  const { data: pendingInvitations = [], isLoadingError: invitationsFailed, refetch: refetchInvitations } = useIncomingInvitations();

  const bloodGroupStats = dashboardData?.bloodGroupStats ?? [];

  // Memoize derived profile values to prevent recalculation on every render
  const profileData = useMemo(() => {
    const firstName = profile?.firstName ?? 'User';
    const city = profile?.location?.city ?? 'Unknown';
    const district = profile?.location?.district ?? '';
    const bloodGroup = profile?.bloodGroup;
    const isAvailable = profile?.isAvailable ?? false;
    const fullName = profile ? `${profile.firstName} ${profile.lastName}`.trim() : '';
    const initials = fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || '??';
    const userLat = profile?.location?.latitude ?? 23.7465;
    const userLng = profile?.location?.longitude ?? 90.376;
    return { firstName, city, district, bloodGroup, isAvailable, initials, userLat, userLng };
  }, [profile]);

  const { firstName, city, district, bloodGroup, isAvailable, initials, userLat, userLng } = profileData;

  // Memoize refresh handler
  const handleRefresh = useCallback(() => {
    refetchDashboard();
    refetchRequests();
    refetchInvitations();
  }, [refetchDashboard, refetchRequests, refetchInvitations]);

  // Memoize navigation handlers to prevent closure recreation
  const navigateToNotifications = useCallback(() => {
    router.push('/(activity)/notifications' as any);
  }, []);

  const navigateToProfile = useCallback(() => {
    router.push('/(profile)' as any);
  }, []);

  const navigateToAvailability = useCallback(() => {
    router.push('/(profile)/availability' as any);
  }, []);

  const navigateToCreateRequest = useCallback(() => {
    router.push('/(requests)/create' as any);
  }, []);

  const navigateToDonors = useCallback(() => {
    router.push('/(donors)' as any);
  }, []);

  const navigateToMyRequests = useCallback(() => {
    router.push('/(requests)' as any);
  }, []);

  const navigateToHistory = useCallback(() => {
    router.push('/(activity)/donation-history' as any);
  }, []);

  const navigateToActivity = useCallback(() => {
    router.push('/(activity)' as any);
  }, []);

  const navigateToViewAllDonors = useCallback(() => {
    router.push({
      pathname: '/(donors)/search-results',
      params: {
        isAvailable: 'true',
        radiusKm: '10',
        latitude: userLat.toString(),
        longitude: userLng.toString(),
        locationName: `${city}${district ? `, ${district}` : ''}`,
      },
    } as any);
  }, [userLat, userLng, city, district]);

  // Memoized handler factories for dynamic navigation
  const handleBloodGroupPress = useCallback((bloodGroup: string) => {
    router.push({
      pathname: '/(donors)/search-results',
      params: {
        bloodGroup,
        isAvailable: 'true',
        radiusKm: '10',
        latitude: userLat.toString(),
        longitude: userLng.toString(),
        locationName: `${city}${district ? `, ${district}` : ''}`,
      },
    } as any);
  }, [userLat, userLng, city, district]);

  const handleDonorPress = useCallback((donorId: string) => {
    router.push(`/(donors)/${donorId}` as any);
  }, []);

  const handleRequestPress = useCallback((requestId: string) => {
    router.push(`/(requests)/${requestId}` as any);
  }, []);

  const handleInvitationPress = useCallback((invitationId: string) => {
    router.push(`/(activity)/incoming-request?id=${invitationId}` as any);
  }, []);

  // Memoize processed donor data to avoid recomputation
  const processedDonors = useMemo(() => {
    const donors = dashboardData?.nearbyDonors ?? [];
    return donors.slice(0, 3).map((donor) => {
      const distance = donor.location
        ? calculateDistance(userLat, userLng, donor.location.latitude, donor.location.longitude)
        : 0;
      const donorInitials = donor.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
      const area = donor.location?.district || donor.location?.city || '';
      return { ...donor, distance, donorInitials, area };
    });
  }, [dashboardData?.nearbyDonors, userLat, userLng]);

  // Memoize processed request data to avoid recomputation
  const processedRequests = useMemo(() => {
    return activeRequests.slice(0, 3).map((request) => {
      const distance = request.location
        ? calculateDistance(userLat, userLng, request.location.latitude, request.location.longitude)
        : 0;
      const isUrgent = request.urgency === 'CRITICAL';
      const expiresAt = new Date(request.expiresAt);
      const timeStr = expiresAt.toLocaleString('en-US', {
        weekday: 'short',
        hour: 'numeric',
        minute: '2-digit',
      });
      return { ...request, distance, isUrgent, timeStr };
    });
  }, [activeRequests, userLat, userLng]);

  // Filter to only pending invitations (ones awaiting donor response)
  const pendingForResponse = useMemo(() => {
    return pendingInvitations
      .filter((inv) => inv.status === 'PENDING' || inv.status === 'SENT' || inv.status === 'SEEN')
      .slice(0, 3);
  }, [pendingInvitations]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Svg width={34} height={34} viewBox="0 0 48 48" accessibilityLabel="Sondhan logo">
          <Path
            d="M24 3C24 3 8 20 8 30.5a16 16 0 0 0 32 0C40 20 24 3 24 3z"
            fill="#D62839"
          />
          <Circle cx="22.5" cy="30" r="6.5" fill="none" stroke="#fff" strokeWidth="3.2" />
          <Path
            d="m27.3 34.8 4.2 4.2"
            stroke="#fff"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </Svg>

        <View style={styles.headerContent}>
          <AppText style={styles.greeting}>Hello, {firstName}</AppText>
          <View style={styles.locationRow}>
            <Svg
              width={13}
              height={13}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#64748B"
              strokeWidth={1.8}
            >
              <Path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
              <Circle cx="12" cy="10" r="2.5" />
            </Svg>
            <AppText style={styles.locationText}>
              {city}{district ? `, ${district}` : ''}
            </AppText>
          </View>
        </View>

        <Pressable
          style={styles.notificationButton}
          onPress={navigateToNotifications}
          accessibilityRole="button"
          accessibilityLabel={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        >
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
          </Svg>
          {unreadCount > 0 && (
            <View style={styles.notificationDot}>
              <AppText style={styles.notificationDotText}>{unreadCount > 9 ? '9+' : unreadCount}</AppText>
            </View>
          )}
        </Pressable>

        <Pressable
          onPress={navigateToProfile}
          style={styles.avatar}
          accessibilityRole="button"
          accessibilityLabel="Your profile"
        >
          <AppText style={styles.avatarText}>{initials}</AppText>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={handleRefresh} colors={[colors.primary]} />
        }
      >
        {/* Availability Status Card */}
        <Pressable
          style={[styles.availabilityCard, !isAvailable && styles.availabilityCardInactive]}
          onPress={navigateToAvailability}
          accessibilityRole="button"
        >
          <View style={[styles.availabilityDot, !isAvailable && styles.availabilityDotInactive]} />
          <View style={styles.availabilityContent}>
            <AppText style={[styles.availabilityTitle, !isAvailable && styles.availabilityTitleInactive]}>
              {isAvailable ? 'You are available to donate' : 'Not available to donate'}
            </AppText>
            {bloodGroup && (
              <AppText style={styles.availabilitySubtext}>
                · {formatBloodGroup(bloodGroup)} · within 10 km
              </AppText>
            )}
          </View>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
            <Path d="m9 18 6-6-6-6" />
          </Svg>
        </Pressable>

        {/* Need Blood Urgently CTA */}
        <View style={styles.urgentCard}>
          <View style={styles.urgentBg} />
          <View style={styles.urgentBadge}>
            <AppText style={styles.urgentBadgeText}>24/7 · Free · Voluntary donors</AppText>
          </View>
          <AppText style={styles.urgentTitle}>Need blood urgently?</AppText>
          <AppText style={styles.urgentText}>
            Post a request in under a minute. We will notify matching donors nearby — you stay in
            control of who contacts you.
          </AppText>
          <View style={styles.urgentButtons}>
            <Pressable
              style={styles.urgentButtonPrimary}
              onPress={navigateToCreateRequest}
              accessibilityRole="button"
            >
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
                <Path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
              </Svg>
              <AppText style={styles.urgentButtonTextPrimary}>Request blood</AppText>
            </Pressable>
            <Pressable
              style={styles.urgentButtonSecondary}
              onPress={navigateToDonors}
              accessibilityRole="button"
            >
              <AppText style={styles.urgentButtonTextSecondary}>Find donors</AppText>
            </Pressable>
          </View>
        </View>

        {/* Quick Actions Grid */}
        <View style={styles.quickActionsGrid}>
          <Pressable
            style={styles.quickAction}
            onPress={navigateToDonors}
            accessibilityRole="button"
          >
            <View style={styles.quickActionIcon}>
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#D62839" strokeWidth={1.8}>
                <Circle cx="11" cy="11" r="7" />
                <Path d="m20 20-3.5-3.5" />
              </Svg>
            </View>
            <AppText style={styles.quickActionLabel}>Find donors</AppText>
          </Pressable>

          <Pressable
            style={styles.quickAction}
            onPress={navigateToCreateRequest}
            accessibilityRole="button"
          >
            <View style={styles.quickActionIcon}>
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#D62839" strokeWidth={1.8}>
                <Path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
                <Path d="M12 11v6M9 14h6" />
              </Svg>
            </View>
            <AppText style={styles.quickActionLabel}>Request blood</AppText>
          </Pressable>

          <Pressable
            style={styles.quickAction}
            onPress={navigateToMyRequests}
            accessibilityRole="button"
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#E8EDF5' }]}>
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#172B4D" strokeWidth={1.8}>
                <Path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
              </Svg>
            </View>
            <AppText style={styles.quickActionLabel}>My requests</AppText>
          </Pressable>

          <Pressable
            style={styles.quickAction}
            onPress={navigateToHistory}
            accessibilityRole="button"
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#E8EDF5' }]}>
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#172B4D" strokeWidth={1.8}>
                <Circle cx="12" cy="12" r="9" />
                <Path d="M12 7v5l3 2" />
              </Svg>
            </View>
            <AppText style={styles.quickActionLabel}>History</AppText>
          </Pressable>
        </View>

        {invitationsFailed && (
          <SectionError text="Could not check for requests sent to you" onRetry={() => void refetchInvitations()} />
        )}

        {/* Pending Requests For You - only show if there are pending invitations */}
        {pendingForResponse.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.pendingHeaderRow}>
                <AppText style={styles.sectionTitle}>Requests for you</AppText>
                <View style={styles.pendingBadge}>
                  <AppText style={styles.pendingBadgeText}>{pendingForResponse.length} pending</AppText>
                </View>
              </View>
              <Pressable onPress={navigateToActivity} accessibilityRole="button">
                <AppText style={styles.sectionLink}>See all</AppText>
              </Pressable>
            </View>
            <View style={styles.list}>
              {pendingForResponse.map((invitation) => (
                <Pressable
                  key={invitation.id}
                  style={styles.pendingCard}
                  onPress={() => handleInvitationPress(invitation.id)}
                  accessibilityRole="button"
                >
                  <View style={styles.pendingCardLeft}>
                    <View style={styles.bloodGroupBadge}>
                      <AppText style={styles.bloodGroupBadgeText}>
                        {invitation.bloodGroup ? formatBloodGroup(invitation.bloodGroup as any) : '?'}
                      </AppText>
                    </View>
                    <View style={styles.pendingCardInfo}>
                      <AppText style={styles.pendingCardTitle} numberOfLines={1}>
                        {invitation.requesterName || 'Someone'} needs {invitation.requiredQuantity || 1} unit{(invitation.requiredQuantity || 1) > 1 ? 's' : ''}
                      </AppText>
                      <AppText style={styles.pendingCardSubtitle} numberOfLines={1}>
                        {invitation.hospitalName || invitation.city || 'Nearby'}
                        {invitation.approxDistanceKm ? ` · ~${invitation.approxDistanceKm.toFixed(1)} km` : ''}
                      </AppText>
                    </View>
                  </View>
                  <View style={styles.respondButton}>
                    <AppText style={styles.respondButtonText}>Respond</AppText>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Donors Near You by Group */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionTitle}>Donors near you by group</AppText>
            <AppText style={styles.sectionSubtitle}>within 10 km</AppText>
          </View>
          {loadingDashboard ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : dashboardFailed ? (
            <SectionError text="Could not load the donors near you" onRetry={() => void refetchDashboard()} />
          ) : (
            <View style={styles.bloodGroupGrid}>
              {bloodGroupStats.map((group) => (
                <Pressable
                  key={group.bloodGroup}
                  style={[styles.bloodGroupChip, group.low && styles.bloodGroupChipLow]}
                  onPress={() => handleBloodGroupPress(group.bloodGroup)}
                  accessibilityRole="button"
                >
                  <AppText style={styles.bloodGroupType}>{group.type}</AppText>
                  <AppText style={[styles.bloodGroupCount, group.low && styles.bloodGroupCountLow]}>
                    {group.low ? `${group.count} · low` : group.count}
                  </AppText>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Available Donors Nearby */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionTitle}>Available donors nearby</AppText>
            <Pressable onPress={navigateToViewAllDonors} accessibilityRole="button">
              <AppText style={styles.sectionLink}>View all</AppText>
            </Pressable>
          </View>
          {loadingDashboard ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : dashboardFailed ? (
            <SectionError text="Could not load the donors near you" onRetry={() => void refetchDashboard()} />
          ) : processedDonors.length > 0 ? (
            <View style={styles.list}>
              {processedDonors.map((donor) => (
                <Pressable
                  key={donor.id}
                  style={styles.donorCard}
                  onPress={() => handleDonorPress(donor.id)}
                  accessibilityRole="button"
                >
                  <View style={styles.donorAvatar}>
                    <AppText style={styles.donorAvatarText}>{donor.donorInitials}</AppText>
                  </View>
                  <View style={styles.donorInfo}>
                    <View style={styles.donorNameRow}>
                      <AppText style={styles.donorName}>{donor.name}</AppText>
                      {donor.isVerified && (
                        <View style={styles.verifiedBadge}>
                          <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#2E9D65" strokeWidth={1.8}>
                            <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
                            <Path d="m9 12 2 2 4-4" />
                          </Svg>
                          <AppText style={styles.verifiedText}>Verified</AppText>
                        </View>
                      )}
                    </View>
                    <AppText style={styles.donorLocation}>
                      {formatDistance(donor.distance)} · {donor.area}
                    </AppText>
                  </View>
                  <View style={styles.bloodGroupBadge}>
                    <AppText style={styles.bloodGroupBadgeText}>
                      {formatBloodGroup(donor.bloodGroup)}
                    </AppText>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <AppText style={styles.emptyText}>No nearby donors found</AppText>
            </View>
          )}
        </View>

        {/* Active Requests Near You */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionTitle}>Active requests near you</AppText>
            <Pressable onPress={navigateToActivity} accessibilityRole="button">
              <AppText style={styles.sectionLink}>See all</AppText>
            </Pressable>
          </View>
          {loadingRequests ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : requestsFailed ? (
            <SectionError text="Could not load the active requests" onRetry={() => void refetchRequests()} />
          ) : processedRequests.length > 0 ? (
            <View style={styles.list}>
              {processedRequests.map((request) => (
                <Pressable
                  key={request.id}
                  style={styles.requestCard}
                  onPress={() => handleRequestPress(request.id)}
                  accessibilityRole="button"
                >
                  <View style={styles.requestHeader}>
                    <View style={styles.bloodGroupBadge}>
                      <AppText style={styles.bloodGroupBadgeText}>
                        {formatBloodGroup(request.bloodGroup)}
                      </AppText>
                    </View>
                    <View style={styles.requestInfo}>
                      <AppText style={styles.requestTitle}>
                        {request.requiredQuantity} {request.requiredQuantity === 1 ? 'unit' : 'units'} · {getRequestPlace(request)}
                      </AppText>
                      <AppText style={styles.requestLocation}>
                        {request.location.city} · {formatDistance(request.distance)} away
                      </AppText>
                    </View>
                    <View style={[styles.urgencyBadge, request.isUrgent && styles.urgencyBadgeUrgent]}>
                      <AppText style={[styles.urgencyBadgeText, request.isUrgent && styles.urgencyBadgeTextUrgent]}>
                        {URGENCY_LABELS[request.urgency] || request.urgency}
                      </AppText>
                    </View>
                  </View>
                  <View style={styles.requestFooter}>
                    <View style={styles.requestTime}>
                      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                        <Circle cx="12" cy="12" r="9" />
                        <Path d="M12 7v5l3 2" />
                      </Svg>
                      <AppText style={styles.requestTimeText}>By {request.timeStr}</AppText>
                    </View>
                    <View style={[styles.statusBadge, request.status === 'ACCEPTED' && styles.statusBadgeSuccess]}>
                      <AppText style={styles.statusBadgeText}>
                        {STATUS_LABELS[request.status] || request.status}
                      </AppText>
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <AppText style={styles.emptyText}>No active requests nearby</AppText>
            </View>
          )}
        </View>

        {/* Your Impact */}
        <View style={styles.impactCard}>
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionTitle}>Your impact</AppText>
            <Pressable onPress={navigateToHistory} accessibilityRole="button">
              <AppText style={styles.sectionLink}>View history</AppText>
            </Pressable>
          </View>
          <View style={styles.impactGrid}>
            <View style={styles.impactStat}>
              <AppText style={styles.impactValue}>{profile?.totalDonations ?? 0}</AppText>
              <AppText style={styles.impactLabel}>Confirmed donations</AppText>
            </View>
            <View style={styles.impactStat}>
              <AppText style={styles.impactValue}>
                up to {(profile?.totalDonations ?? 0) * PATIENTS_PER_DONATION}
              </AppText>
              <AppText style={styles.impactLabel}>Patients helped (estimate)</AppText>
            </View>
          </View>
          <AppText style={styles.impactNote}>
            One donation may help up to {PATIENTS_PER_DONATION} patients. Only donations confirmed by the requester
            count.
          </AppText>
        </View>
      </ScrollView>

      {/* FAB */}
      <FAB
        icon={
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={colors.textInverse} strokeWidth={2}>
            <Path d="M12 5v14M5 12h14" />
          </Svg>
        }
        onPress={navigateToCreateRequest}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.base,
    paddingBottom: spacing.sm,
    paddingLeft: spacing.lg,
  },
  headerContent: {
    flex: 1,
    gap: spacing.xxs,
  },
  greeting: {
    ...typography.h2,
    color: colors.navy,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  locationText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  notificationButton: {
    width: components.iconButton.size,
    height: components.iconButton.size,
    borderRadius: radii.full,
    borderWidth: components.border.default,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 18,
    height: 18,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationDotText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textInverse,
  },
  avatar: {
    width: components.touchTarget.min,
    height: components.touchTarget.min,
    borderRadius: radii.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...typography.body,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 100,
    gap: spacing.base,
  },
  availabilityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing['md+'],
    paddingHorizontal: spacing['md+'],
    backgroundColor: colors.successSurface,
    borderWidth: components.border.default,
    borderColor: colors.successMuted,
    borderRadius: components.input.radius,
  },
  availabilityCardInactive: {
    backgroundColor: colors.background,
    borderColor: colors.border,
  },
  availabilityDot: {
    width: 10,
    height: 10,
    borderRadius: radii.full,
    backgroundColor: colors.success,
    shadowColor: colors.success,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  availabilityDotInactive: {
    backgroundColor: colors.textMuted,
    shadowColor: colors.textMuted,
  },
  availabilityContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  availabilityTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.successDark,
  },
  availabilityTitleInactive: {
    color: colors.textSecondary,
  },
  availabilitySubtext: {
    ...typography.body,
    color: colors.textSecondary,
  },
  urgentCard: {
    backgroundColor: colors.navy,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing['md+'],
    position: 'relative',
    overflow: 'hidden',
  },
  urgentBg: {
    position: 'absolute',
    right: -36,
    top: -36,
    width: 150,
    height: 150,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,107,107,0.16)',
  },
  urgentBadge: {
    alignSelf: 'flex-start',
    paddingVertical: spacing['xs+'],
    paddingHorizontal: spacing['sm+'],
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  urgentBadgeText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.accentCoralLight,
  },
  urgentTitle: {
    ...typography.h1,
    color: colors.textInverse,
  },
  urgentText: {
    ...typography.body,
    color: colors.textDisabled,
  },
  urgentButtons: {
    flexDirection: 'row',
    gap: spacing['sm+'],
  },
  urgentButtonPrimary: {
    flex: 1,
    height: components.touchTarget.comfortable,
    borderRadius: components.input.radius,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  urgentButtonTextPrimary: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textInverse,
  },
  urgentButtonSecondary: {
    height: components.touchTarget.comfortable,
    borderRadius: components.input.radius,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  urgentButtonTextSecondary: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textInverse,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: spacing['sm+'],
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: radii.xl,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.navy,
  },
  sectionSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  sectionLink: {
    ...typography.body,
    fontWeight: '600',
    color: colors.primary,
  },
  loadingRow: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  bloodGroupGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  bloodGroupChip: {
    flex: 1,
    minWidth: '22%',
    height: 60,
    borderRadius: radii.md,
    borderWidth: components.border.default,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
  },
  bloodGroupChipLow: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primaryMuted,
  },
  bloodGroupType: {
    ...typography.h3,
    color: colors.navy,
  },
  bloodGroupCount: {
    ...typography.caption,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  bloodGroupCountLow: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  list: {
    gap: spacing.md,
  },
  emptyCard: {
    padding: spacing.xl,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: components.border.default,
    borderColor: colors.border,
    borderRadius: components.input.radius,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  donorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.base,
    backgroundColor: colors.surface,
    borderWidth: components.border.default,
    borderColor: colors.border,
    borderRadius: radii.lg,
  },
  donorAvatar: {
    width: components.touchTarget.comfortable,
    height: components.touchTarget.comfortable,
    borderRadius: radii.full,
    backgroundColor: colors.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donorAvatarText: {
    ...typography.body,
    fontWeight: '700',
    color: colors.navy,
  },
  donorInfo: {
    flex: 1,
    gap: 3,
  },
  donorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['xs+'],
  },
  donorName: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xxs,
    paddingHorizontal: spacing['xs+'],
    borderRadius: radii.xs,
    backgroundColor: colors.successLight,
  },
  verifiedText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.successDark,
  },
  donorLocation: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  bloodGroupBadge: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeText: {
    ...typography.h3,
    color: colors.primary,
  },
  requestCard: {
    padding: spacing.base,
    backgroundColor: colors.surface,
    borderWidth: components.border.default,
    borderColor: colors.border,
    borderRadius: radii.lg,
    gap: spacing.md,
  },
  requestHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  requestInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  requestTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  requestLocation: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  urgencyBadge: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing['sm+'],
    borderRadius: radii.xs,
    backgroundColor: colors.warningLight,
  },
  urgencyBadgeUrgent: {
    backgroundColor: colors.primaryLight,
  },
  urgencyBadgeText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.warningDark,
  },
  urgencyBadgeTextUrgent: {
    color: colors.primaryDark,
  },
  requestFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.md,
    borderTopWidth: components.border.default,
    borderTopColor: colors.border,
  },
  requestTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['xs+'],
  },
  requestTimeText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing['sm+'],
    borderRadius: radii.xs,
    backgroundColor: colors.infoLight,
  },
  statusBadgeSuccess: {
    backgroundColor: colors.successLight,
  },
  statusBadgeText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.navy,
  },
  impactCard: {
    padding: spacing.base,
    backgroundColor: colors.surface,
    borderWidth: components.border.default,
    borderColor: colors.border,
    borderRadius: radii.lg,
    gap: spacing.base,
  },
  impactGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.base,
  },
  impactStat: {
    width: '47%',
    gap: spacing.xs,
  },
  impactValue: {
    ...typography.display,
    color: colors.navy,
  },
  impactLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  impactNote: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  // Pending invitations styles
  pendingHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pendingBadge: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing['sm+'],
    borderRadius: radii.full,
    backgroundColor: colors.primaryLight,
  },
  pendingBadgeText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  pendingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.primaryLight,
    borderWidth: components.border.thick,
    borderColor: colors.primaryMuted,
    borderRadius: radii.lg,
    gap: spacing.md,
  },
  pendingCardLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  pendingCardInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  pendingCardTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.navy,
  },
  pendingCardSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  respondButton: {
    paddingVertical: spacing['sm+'],
    paddingHorizontal: spacing.base,
    borderRadius: radii.sm,
    backgroundColor: colors.primary,
  },
  respondButtonText: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textInverse,
  },
});
