import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText, ErrorState, LoadingState } from '@/components/ui';
import { useDonorDetail } from '@/features/donors';
import { colors } from '@/theme';

/**
 * 12 Donor Profile Screen
 * Design reference: DonorProfile.dc.html
 *
 * Shows privacy-safe donor information with stats, badges, and request action.
 * Route: /(donors)/[id]
 */
export default function DonorProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [requestSent, setRequestSent] = useState(false);

  // TODO: Replace with real API call
  const { data: donor, isLoading, error, refetch } = useDonorDetail(id);

  // Mock data for now - matching design
  const mockDonor = {
    initials: 'TA',
    name: 'Tanvir A.',
    bloodGroup: 'O−',
    verified: true,
    distance: '~1.2 km away',
    area: 'Dhanmondi, Dhaka',
    memberSince: 'Member since 2023',
    isAvailable: true,
    stats: {
      donations: '8',
      responseRate: '96%',
      typicalReply: '~1 h',
    },
    badges: [
      { label: '5+ donations', color: 'red' },
      { label: 'Quick responder', color: 'navy' },
      { label: 'Phone & ID verified', color: 'green' },
    ],
  };

  if (isLoading) {
    return <LoadingState message="Loading donor profile..." />;
  }

  if (error) {
    return (
      <ErrorState
        title="Profile unavailable"
        description="Could not load donor profile. Please try again."
        onRetry={() => void refetch()}
      />
    );
  }

  const handleSendRequest = () => {
    setRequestSent(true);
    // TODO: Send actual request
  };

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
        <AppText style={styles.headerTitle}>Donor profile</AppText>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Profile card */}
          <View style={styles.profileCard}>
            {/* Avatar with blood group badge */}
            <View style={styles.avatarContainer}>
              <View style={styles.avatarLarge}>
                <AppText style={styles.avatarText}>{mockDonor.initials}</AppText>
              </View>
              <View style={styles.bloodGroupBadgeSmall}>
                <AppText style={styles.bloodGroupBadgeSmallText}>{mockDonor.bloodGroup}</AppText>
              </View>
            </View>

            {/* Name and verification */}
            <View style={styles.nameContainer}>
              <View style={styles.nameRow}>
                <AppText style={styles.name}>{mockDonor.name}</AppText>
                {mockDonor.verified && (
                  <View style={styles.verifiedBadge}>
                    <Svg width={16} height={16} viewBox="0 0 24 24" fill="#fff" stroke="#fff" strokeWidth={1.8}>
                      <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
                      <Path d="m9 12 2 2 4-4" />
                    </Svg>
                    <AppText style={styles.verifiedText}>Verified</AppText>
                  </View>
                )}
              </View>
              <AppText style={styles.locationText}>
                {mockDonor.distance} · {mockDonor.area} · {mockDonor.memberSince}
              </AppText>
            </View>

            {/* Availability badge */}
            <View style={styles.availabilityBadge}>
              <AppText style={styles.availabilityBadgeText}>Available to donate</AppText>
            </View>
          </View>

          {/* Stats grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <AppText style={styles.statNumber}>{mockDonor.stats.donations}</AppText>
              <AppText style={styles.statLabel}>Verified donations</AppText>
            </View>
            <View style={styles.statCard}>
              <AppText style={styles.statNumber}>{mockDonor.stats.responseRate}</AppText>
              <AppText style={styles.statLabel}>Response rate</AppText>
            </View>
            <View style={styles.statCard}>
              <AppText style={styles.statNumber}>{mockDonor.stats.typicalReply}</AppText>
              <AppText style={styles.statLabel}>Typical reply</AppText>
            </View>
          </View>

          {/* Badges section */}
          <View style={styles.badgesCard}>
            <AppText style={styles.badgesTitle}>Badges</AppText>
            <View style={styles.badgesRow}>
              {mockDonor.badges.map((badge, index) => (
                <View
                  key={index}
                  style={[
                    styles.badge,
                    badge.color === 'red' && styles.badgeRed,
                    badge.color === 'navy' && styles.badgeNavy,
                    badge.color === 'green' && styles.badgeGreen,
                  ]}
                >
                  <AppText
                    style={[
                      styles.badgeText,
                      badge.color === 'red' && styles.badgeTextRed,
                      badge.color === 'navy' && styles.badgeTextNavy,
                      badge.color === 'green' && styles.badgeTextGreen,
                    ]}
                  >
                    {badge.label}
                  </AppText>
                </View>
              ))}
            </View>
          </View>

          {/* Privacy card */}
          <View style={styles.privacyCard}>
            <View style={styles.privacyHeader}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                <Rect x="5" y="11" width="14" height="10" rx="2" />
                <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </Svg>
              <AppText style={styles.privacyTitle}>Contact details are private</AppText>
            </View>
            {/* Skeleton loaders */}
            <View style={styles.skeletonRow}>
              <View style={[styles.skeleton, { width: 120 }]} />
              <View style={[styles.skeleton, { width: 80 }]} />
            </View>
            <AppText style={styles.privacyText}>
              If {mockDonor.name.split(' ')[0]} accepts your request, a private chat opens. Phone numbers
              are shared only if either of you chooses.
            </AppText>
          </View>

          {/* Disclaimer */}
          <AppText style={styles.disclaimer}>
            Last donation, eligibility and health details are not shown publicly. The hospital will confirm
            donor suitability.
          </AppText>

          {/* Spacer */}
          <View style={{ height: 20 }} />

          {/* Action button or success note */}
          {!requestSent ? (
            <Pressable
              style={styles.sendButton}
              onPress={handleSendRequest}
              accessibilityRole="button"
              accessibilityLabel="Send blood request"
            >
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
                <Path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />
              </Svg>
              <AppText style={styles.sendButtonText}>Send blood request</AppText>
            </Pressable>
          ) : (
            <View style={styles.successNote}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#2E9D65" strokeWidth={2.4}>
                <Path d="M5 12l5 5L20 7" />
              </Svg>
              <View style={styles.successNoteContent}>
                <AppText style={styles.successNoteText}>
                  <AppText style={styles.successNoteBold}>Request SDN-1874 sent.</AppText> Status: Donor
                  contacted.
                </AppText>
              </View>
              <Pressable
                onPress={() => router.push('/(requests)/SDN-1874' as any)}
                accessibilityRole="button"
              >
                <AppText style={styles.trackLink}>Track</AppText>
              </Pressable>
            </View>
          )}

          {/* Bottom actions */}
          <View style={styles.bottomActions}>
            <Pressable style={styles.ghostButton} accessibilityRole="button">
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                <Path d="M5 21V4h11l-1.5 4L16 12H5" />
              </Svg>
              <AppText style={styles.ghostButtonText}>Report profile</AppText>
            </Pressable>
            <Pressable style={styles.ghostButton} accessibilityRole="button">
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                <Circle cx="12" cy="12" r="9" />
                <Path d="m5.6 5.6 12.8 12.8" />
              </Svg>
              <AppText style={styles.ghostButtonText}>Block user</AppText>
            </Pressable>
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
    fontSize: 17,
    fontWeight: '600',
    color: colors.navy,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 32,
    gap: 18,
  },
  profileCard: {
    padding: 24,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: 10,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarLarge: {
    width: 88,
    height: 88,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 32,
    color: colors.surface,
  },
  bloodGroupBadgeSmall: {
    position: 'absolute',
    right: -8,
    bottom: -4,
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeSmallText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: colors.surface,
  },
  nameContainer: {
    alignItems: 'center',
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 26,
    lineHeight: 32,
    color: colors.navy,
    letterSpacing: -0.01 * 26,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: '#3B82F6',
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.surface,
  },
  locationText: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  availabilityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#E6F5ED',
  },
  availabilityBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E9D65',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: 2,
  },
  statNumber: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 22,
    color: colors.navy,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  badgesCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  badgesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeRed: {
    backgroundColor: '#FDECEE',
  },
  badgeNavy: {
    backgroundColor: '#E8EBF0',
  },
  badgeGreen: {
    backgroundColor: '#E6F5ED',
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '500',
  },
  badgeTextRed: {
    color: colors.primary,
  },
  badgeTextNavy: {
    color: colors.navy,
  },
  badgeTextGreen: {
    color: '#2E9D65',
  },
  privacyCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  privacyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  privacyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  skeletonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  skeleton: {
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E2E8F0',
  },
  privacyText: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  disclaimer: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.textSecondary,
  },
  sendButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sendButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  successNote: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#E6F5ED',
    borderWidth: 1,
    borderColor: '#7FD6A8',
    gap: 10,
  },
  successNoteContent: {
    flex: 1,
  },
  successNoteText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.navy,
  },
  successNoteBold: {
    fontWeight: '600',
  },
  trackLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2E9D65',
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  ghostButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  ghostButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
});
