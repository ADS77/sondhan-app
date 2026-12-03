import { router } from 'expo-router';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { formatBloodGroup } from '@/features/profile/blood-group';
import {
  useNearbyDonors,
  useBloodGroupStats,
  useActiveRequests,
  calculateDistance,
  formatDistance,
} from '@/features/home/use-home-data';
import { useUnreadCount } from '@/features/notifications/use-notifications';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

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

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const profile = useSessionStore((state) => state.profile);
  const { data: unreadCount = 0 } = useUnreadCount(true);

  // Data hooks
  const { data: nearbyDonors = [], isLoading: loadingDonors, refetch: refetchDonors } = useNearbyDonors();
  const { data: bloodGroupStats = [], isLoading: loadingStats, refetch: refetchStats } = useBloodGroupStats();
  const { data: activeRequests = [], isLoading: loadingRequests, refetch: refetchRequests } = useActiveRequests();

  const isLoading = loadingDonors || loadingStats || loadingRequests;

  const firstName = profile?.firstName ?? 'User';
  const city = profile?.location?.city ?? 'Unknown';
  const district = profile?.location?.district ?? '';
  const bloodGroup = profile?.bloodGroup;
  const isAvailable = profile?.isAvailable ?? false;
  const fullName = profile ? `${profile.firstName} ${profile.lastName}`.trim() : '';
  const initials = fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || '??';
  const userLat = profile?.location?.latitude ?? 23.7465;
  const userLng = profile?.location?.longitude ?? 90.376;

  const handleRefresh = () => {
    refetchDonors();
    refetchStats();
    refetchRequests();
  };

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
          onPress={() => router.push('/(activity)/notifications' as any)}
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
          onPress={() => router.push('/(profile)' as any)}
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
          onPress={() => router.push('/(profile)/availability' as any)}
          accessibilityRole="button"
        >
          <View style={[styles.availabilityDot, !isAvailable && styles.availabilityDotInactive]} />
          <View style={styles.availabilityContent}>
            <AppText style={[styles.availabilityTitle, !isAvailable && styles.availabilityTitleInactive]}>
              {isAvailable ? "You're available to donate" : 'Not available to donate'}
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
            Post a request in under a minute. We'll notify matching donors nearby — you stay in
            control of who contacts you.
          </AppText>
          <View style={styles.urgentButtons}>
            <Pressable
              style={styles.urgentButtonPrimary}
              onPress={() => router.push('/(requests)/create' as any)}
              accessibilityRole="button"
            >
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
                <Path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
              </Svg>
              <AppText style={styles.urgentButtonTextPrimary}>Request blood</AppText>
            </Pressable>
            <Pressable
              style={styles.urgentButtonSecondary}
              onPress={() => router.push('/(donors)' as any)}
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
            onPress={() => router.push('/(donors)' as any)}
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
            onPress={() => router.push('/(requests)/create' as any)}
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
            onPress={() => router.push('/(requests)' as any)}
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
            onPress={() => router.push('/(activity)/donation-history' as any)}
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

        {/* Donors Near You by Group */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionTitle}>Donors near you by group</AppText>
            <AppText style={styles.sectionSubtitle}>within 10 km</AppText>
          </View>
          {loadingStats ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : (
            <View style={styles.bloodGroupGrid}>
              {bloodGroupStats.map((group) => (
                <Pressable
                  key={group.bloodGroup}
                  style={[styles.bloodGroupChip, group.low && styles.bloodGroupChipLow]}
                  onPress={() => router.push(`/(donors)?bloodGroup=${group.bloodGroup}` as any)}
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
            <Pressable onPress={() => router.push('/(donors)' as any)} accessibilityRole="button">
              <AppText style={styles.sectionLink}>View donors</AppText>
            </Pressable>
          </View>
          {loadingDonors ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : nearbyDonors.length > 0 ? (
            <View style={styles.list}>
              {nearbyDonors.slice(0, 3).map((donor) => {
                const distance = donor.location
                  ? calculateDistance(userLat, userLng, donor.location.latitude, donor.location.longitude)
                  : 0;
                const initials = donor.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
                const area = donor.location?.district || donor.location?.city || '';

                return (
                  <Pressable
                    key={donor.id}
                    style={styles.donorCard}
                    onPress={() => router.push(`/(donors)/${donor.id}` as any)}
                    accessibilityRole="button"
                  >
                    <View style={styles.donorAvatar}>
                      <AppText style={styles.donorAvatarText}>{initials}</AppText>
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
                        {formatDistance(distance)} · {area}
                      </AppText>
                    </View>
                    <View style={styles.bloodGroupBadge}>
                      <AppText style={styles.bloodGroupBadgeText}>
                        {formatBloodGroup(donor.bloodGroup)}
                      </AppText>
                    </View>
                  </Pressable>
                );
              })}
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
            <Pressable onPress={() => router.push('/(activity)' as any)} accessibilityRole="button">
              <AppText style={styles.sectionLink}>See all</AppText>
            </Pressable>
          </View>
          {loadingRequests ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : activeRequests.length > 0 ? (
            <View style={styles.list}>
              {activeRequests.slice(0, 3).map((request) => {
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

                return (
                  <Pressable
                    key={request.id}
                    style={styles.requestCard}
                    onPress={() => router.push(`/(requests)/${request.id}` as any)}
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
                          {request.requiredQuantity} {request.requiredQuantity === 1 ? 'unit' : 'units'} · {request.location.address || request.location.city}
                        </AppText>
                        <AppText style={styles.requestLocation}>
                          {request.location.city} · {formatDistance(distance)} away
                        </AppText>
                      </View>
                      <View style={[styles.urgencyBadge, isUrgent && styles.urgencyBadgeUrgent]}>
                        <AppText style={[styles.urgencyBadgeText, isUrgent && styles.urgencyBadgeTextUrgent]}>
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
                        <AppText style={styles.requestTimeText}>By {timeStr}</AppText>
                      </View>
                      <View style={[styles.statusBadge, request.status === 'ACCEPTED' && styles.statusBadgeSuccess]}>
                        <AppText style={styles.statusBadgeText}>
                          {STATUS_LABELS[request.status] || request.status}
                        </AppText>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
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
            <Pressable onPress={() => router.push('/(activity)/donation-history' as any)} accessibilityRole="button">
              <AppText style={styles.sectionLink}>View history</AppText>
            </Pressable>
          </View>
          <View style={styles.impactGrid}>
            <View style={styles.impactStat}>
              <AppText style={styles.impactValue}>{profile?.totalDonations ?? 0}</AppText>
              <AppText style={styles.impactLabel}>Total donations</AppText>
            </View>
            <View style={styles.impactStat}>
              <AppText style={[styles.impactValue, { color: '#1E7A4C' }]}>
                {profile?.isVerified ? profile?.totalDonations ?? 0 : 0}
              </AppText>
              <AppText style={styles.impactLabel}>Verified donations</AppText>
            </View>
            <View style={styles.impactStat}>
              <AppText style={styles.impactValue}>
                up to {(profile?.totalDonations ?? 0) * 3}
              </AppText>
              <AppText style={styles.impactLabel}>Patients helped (estimate)</AppText>
            </View>
            <View style={styles.impactStat}>
              <AppText style={styles.impactValue}>{profile?.ratingCount ?? 0}</AppText>
              <AppText style={styles.impactLabel}>Requests you supported</AppText>
            </View>
          </View>
          <AppText style={styles.impactNote}>
            Estimate assumes one donation may help up to 3 patients. Only requester-confirmed
            donations count as verified.
          </AppText>
        </View>
      </ScrollView>

      {/* FAB */}
      <Pressable
        style={styles.fab}
        onPress={() => router.push('/(requests)/create' as any)}
        accessibilityRole="button"
        accessibilityLabel="Request blood"
      >
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2}>
          <Path d="M12 5v14M5 12h14" />
        </Svg>
      </Pressable>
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
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    paddingLeft: 20,
  },
  headerContent: {
    flex: 1,
    gap: 2,
  },
  greeting: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 19,
    lineHeight: 24,
    color: colors.navy,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 12,
    color: '#64748B',
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 999,
    backgroundColor: '#D62839',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationDotText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.surface,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: '#FDECEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#B01E2E',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 100,
    gap: 16,
  },
  availabilityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    paddingHorizontal: 14,
    backgroundColor: '#F3FAF6',
    borderWidth: 1,
    borderColor: '#BFE3CF',
    borderRadius: 14,
  },
  availabilityCardInactive: {
    backgroundColor: '#F8FAFC',
    borderColor: colors.border,
  },
  availabilityDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#2E9D65',
    shadowColor: '#2E9D65',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  availabilityDotInactive: {
    backgroundColor: '#94A3B8',
    shadowColor: '#94A3B8',
  },
  availabilityContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  availabilityTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#155C39',
  },
  availabilityTitleInactive: {
    color: '#64748B',
  },
  availabilitySubtext: {
    fontSize: 14,
    color: '#475569',
  },
  urgentCard: {
    backgroundColor: '#172B4D',
    borderRadius: 16,
    padding: 20,
    gap: 14,
    position: 'relative',
    overflow: 'hidden',
  },
  urgentBg: {
    position: 'absolute',
    right: -36,
    top: -36,
    width: 150,
    height: 150,
    borderRadius: 999,
    backgroundColor: 'rgba(255,107,107,0.16)',
  },
  urgentBadge: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  urgentBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFD5D9',
  },
  urgentTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 22,
    lineHeight: 28,
    color: colors.surface,
  },
  urgentText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#CBD5E1',
  },
  urgentButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  urgentButtonPrimary: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#D62839',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  urgentButtonTextPrimary: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.surface,
  },
  urgentButtonSecondary: {
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  urgentButtonTextSecondary: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.surface,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#FDECEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    lineHeight: 24,
    color: colors.navy,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  sectionLink: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D62839',
  },
  loadingRow: {
    padding: 24,
    alignItems: 'center',
  },
  bloodGroupGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bloodGroupChip: {
    flex: 1,
    minWidth: '22%',
    height: 60,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  bloodGroupChipLow: {
    backgroundColor: '#FDECEE',
    borderColor: '#F3B5BC',
  },
  bloodGroupType: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 16,
    color: colors.navy,
  },
  bloodGroupCount: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  bloodGroupCountLow: {
    fontSize: 12,
    fontWeight: '600',
    color: '#B01E2E',
  },
  list: {
    gap: 12,
  },
  emptyCard: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
  },
  donorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
  },
  donorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: '#E8EDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donorAvatarText: {
    fontSize: 14,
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
    gap: 6,
  },
  donorName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
    backgroundColor: '#E6F5ED',
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1E7A4C',
  },
  donorLocation: {
    fontSize: 12,
    color: '#64748B',
  },
  bloodGroupBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FDECEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeText: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 15,
    color: '#D62839',
  },
  requestCard: {
    padding: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    gap: 12,
  },
  requestHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  requestInfo: {
    flex: 1,
    gap: 4,
  },
  requestTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  requestLocation: {
    fontSize: 12,
    color: '#64748B',
  },
  urgencyBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: '#FEF3C7',
  },
  urgencyBadgeUrgent: {
    backgroundColor: '#FDECEE',
  },
  urgencyBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
  },
  urgencyBadgeTextUrgent: {
    color: '#B01E2E',
  },
  requestFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  requestTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  requestTimeText: {
    fontSize: 13,
    color: '#64748B',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: '#E8EDF5',
  },
  statusBadgeSuccess: {
    backgroundColor: '#E6F5ED',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#172B4D',
  },
  impactCard: {
    padding: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    gap: 16,
  },
  impactGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  impactStat: {
    width: '47%',
    gap: 4,
  },
  impactValue: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 24,
    color: colors.navy,
  },
  impactLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  impactNote: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: '#D62839',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: 'rgba(214,40,57,0.4)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 8,
  },
});
