import { useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { toApiError } from '@/api/errors';
import { AppText } from '@/components/ui';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { useAvailabilityToggle } from '@/features/profile/use-profile-edit';
import { useUnreadCount } from '@/features/notifications/use-notifications';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

/**
 * 28 Profile Screen
 * Design reference: Profile.dc.html
 *
 * Main profile screen with personal information, activity, and settings.
 */

/** Format member since date */
function formatMemberSince(isoString: string | null | undefined): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return `Member since ${date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`;
}

/** Format last donation date */
function formatLastDonation(isoString: string | null | undefined): string {
  if (!isoString) return 'No donation recorded';
  const date = new Date(isoString);
  return `last donation ${date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}`;
}

/** Get initials from name */
function getInitials(firstName?: string, lastName?: string): string {
  const first = firstName?.[0] ?? '';
  const last = lastName?.[0] ?? '';
  return (first + last).toUpperCase() || '??';
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const profile = useSessionStore((state) => state.profile);
  const signOut = useSessionStore((state) => state.signOut);
  const { data: unreadCount = 0 } = useUnreadCount(true);
  const availabilityToggle = useAvailabilityToggle();

  const isAvailable = profile?.isAvailable ?? false;
  const firstName = profile?.firstName ?? '';
  const lastName = profile?.lastName ?? '';
  const fullName = `${firstName} ${lastName}`.trim() || 'Unknown User';
  const initials = getInitials(firstName, lastName);
  const bloodGroup = formatBloodGroup(profile?.bloodGroup ?? 'UNKNOWN');
  const isVerified = profile?.isVerified ?? false;
  const memberSince = formatMemberSince(profile?.memberSince);
  const totalDonations = profile?.totalDonations ?? 0;
  const lastDonation = formatLastDonation(profile?.lastDonationDate);

  // Location info
  const city = profile?.location?.city ?? '';
  const district = profile?.location?.district ?? '';
  const address = profile?.location?.address ?? '';
  const locationDisplay = [city, district].filter(Boolean).join(', ') || 'Location not set';

  // Contact info (masked for privacy display)
  const phone = profile?.phone ?? '';
  const email = profile?.email ?? '';

  const handleAvailabilityToggle = () => {
    availabilityToggle.mutate(!isAvailable, {
      onError: (error) => Alert.alert('Could not update availability', toApiError(error).message),
    });
  };

  const handleLogout = async () => {
    await signOut();
    router.replace('/(auth)/login');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <AppText style={styles.headerTitle}>Profile</AppText>
        <Pressable
          onPress={() => router.push('/(activity)/notifications' as any)}
          style={styles.notificationButton}
          accessibilityRole="button"
          accessibilityLabel={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
          </Svg>
          {unreadCount > 0 && (
            <View style={styles.notificationBadge}>
              <AppText style={styles.notificationBadgeText}>{unreadCount > 9 ? '9+' : unreadCount}</AppText>
            </View>
          )}
        </Pressable>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Profile card */}
          <View style={styles.profileCard}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <AppText style={styles.avatarText}>{initials}</AppText>
              </View>
              <View style={styles.bloodGroupBadgeSmall}>
                <AppText style={styles.bloodGroupBadgeSmallText}>{bloodGroup}</AppText>
              </View>
            </View>
            <View style={styles.profileInfo}>
              <AppText style={styles.profileName}>{fullName}</AppText>
              {isVerified && (
                <View style={styles.verifiedRow}>
                  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#2E9D65" strokeWidth={2}>
                    <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
                    <Path d="m9 12 2 2 4-4" />
                  </Svg>
                  <AppText style={styles.verifiedText}>Verified</AppText>
                </View>
              )}
              {memberSince && <AppText style={styles.memberSince}>{memberSince}</AppText>}
            </View>
            <Pressable
              style={styles.editButton}
              onPress={() => router.push('/(profile)/edit' as any)}
              accessibilityRole="button"
            >
              <AppText style={styles.editButtonText}>Edit</AppText>
            </Pressable>
          </View>

          {/* Availability card */}
          <Pressable
            style={[styles.availabilityCard, isAvailable && styles.availabilityCardActive]}
            onPress={() => router.push('/(profile)/availability' as any)}
            accessibilityRole="button"
          >
            <View style={[styles.availabilityIcon, isAvailable && styles.availabilityIconActive]}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#2E9D65" strokeWidth={1.8}>
                <Path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
              </Svg>
            </View>
            <View style={styles.availabilityContent}>
              <AppText style={[styles.availabilityTitle, isAvailable && styles.availabilityTitleActive]}>
                {isAvailable ? 'Available to donate' : 'Not available'}
              </AppText>
              <AppText style={styles.availabilitySubtitle}>
                {lastDonation}
              </AppText>
            </View>
            <Pressable
              style={[styles.toggle, isAvailable && styles.toggleOn]}
              onPress={handleAvailabilityToggle}
              disabled={availabilityToggle.isPending}
              accessibilityRole="switch"
              accessibilityState={{ checked: isAvailable }}
            >
              <View style={[styles.toggleThumb, isAvailable && styles.toggleThumbOn]} />
            </Pressable>
          </Pressable>

          {/* Personal information */}
          <View style={styles.section}>
            <AppText style={styles.sectionLabel}>Personal information</AppText>
            <View style={styles.list}>
              {phone && (
                <View style={styles.listItem}>
                  <View style={styles.listItemContent}>
                    <AppText style={styles.listItemLabel}>Phone</AppText>
                    <AppText style={styles.listItemValue}>{phone}</AppText>
                  </View>
                  <View style={styles.privateBadge}>
                    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={2}>
                      <Rect x="5" y="11" width="14" height="10" rx="2" />
                      <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    </Svg>
                    <AppText style={styles.privateBadgeText}>Private</AppText>
                  </View>
                </View>
              )}

              {email && (
                <View style={styles.listItem}>
                  <View style={styles.listItemContent}>
                    <AppText style={styles.listItemLabel}>Email</AppText>
                    <AppText style={styles.listItemValue}>{email}</AppText>
                  </View>
                  <View style={styles.privateBadge}>
                    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={2}>
                      <Rect x="5" y="11" width="14" height="10" rx="2" />
                      <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    </Svg>
                    <AppText style={styles.privateBadgeText}>Private</AppText>
                  </View>
                </View>
              )}

              <View style={styles.listItem}>
                <View style={styles.listItemContent}>
                  <AppText style={styles.listItemLabel}>Location</AppText>
                  <AppText style={styles.listItemValue}>{locationDisplay}</AppText>
                </View>
                <View style={[styles.privateBadge, styles.visibleBadge]}>
                  <AppText style={[styles.privateBadgeText, styles.visibleBadgeText]}>Area visible</AppText>
                </View>
              </View>

              {address && (
                <View style={styles.listItem}>
                  <View style={styles.listItemContent}>
                    <AppText style={styles.listItemLabel}>Address</AppText>
                    <AppText style={styles.listItemValue}>{address}</AppText>
                  </View>
                  <View style={styles.privateBadge}>
                    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={2}>
                      <Rect x="5" y="11" width="14" height="10" rx="2" />
                      <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    </Svg>
                    <AppText style={styles.privateBadgeText}>Private</AppText>
                  </View>
                </View>
              )}
            </View>
          </View>

          {/* Activity */}
          <View style={styles.section}>
            <AppText style={styles.sectionLabel}>Activity</AppText>
            <View style={styles.list}>
              <Pressable
                style={styles.linkItem}
                onPress={() => router.push('/(activity)/donation-history' as any)}
                accessibilityRole="button"
              >
                <View style={styles.linkItemIcon}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Circle cx="12" cy="12" r="9" />
                    <Path d="M12 7v5l3 2" />
                  </Svg>
                </View>
                <AppText style={styles.linkItemText}>Donation history</AppText>
                <View style={styles.linkItemCount}>
                  <AppText style={styles.linkItemCountText}>{totalDonations}</AppText>
                </View>
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Path d="m9 18 6-6-6-6" />
                </Svg>
              </Pressable>

              <Pressable
                style={styles.linkItem}
                onPress={() => router.push('/(requests)' as any)}
                accessibilityRole="button"
              >
                <View style={styles.linkItemIcon}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
                  </Svg>
                </View>
                <AppText style={styles.linkItemText}>My blood requests</AppText>
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Path d="m9 18 6-6-6-6" />
                </Svg>
              </Pressable>

              <Pressable
                style={styles.linkItem}
                onPress={() => router.push('/(home)/dashboard' as any)}
                accessibilityRole="button"
              >
                <View style={styles.linkItemIcon}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Path d="M3 12h4l3-8 4 16 3-8h4" />
                  </Svg>
                </View>
                <AppText style={styles.linkItemText}>Dashboard & impact</AppText>
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Path d="m9 18 6-6-6-6" />
                </Svg>
              </Pressable>
            </View>
          </View>

          {/* Settings */}
          <View style={styles.section}>
            <AppText style={styles.sectionLabel}>Settings</AppText>
            <View style={styles.list}>
              <Pressable
                style={styles.linkItem}
                onPress={() => router.push('/(profile)/privacy' as any)}
                accessibilityRole="button"
              >
                <View style={styles.linkItemIcon}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
                    <Circle cx="12" cy="12" r="3" />
                  </Svg>
                </View>
                <AppText style={styles.linkItemText}>Privacy & discoverability</AppText>
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Path d="m9 18 6-6-6-6" />
                </Svg>
              </Pressable>

              <Pressable
                style={styles.linkItem}
                onPress={() => router.push('/(profile)/security' as any)}
                accessibilityRole="button"
              >
                <View style={styles.linkItemIcon}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Rect x="5" y="11" width="14" height="10" rx="2" />
                    <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </Svg>
                </View>
                <AppText style={styles.linkItemText}>Security & password</AppText>
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Path d="m9 18 6-6-6-6" />
                </Svg>
              </Pressable>

              <Pressable
                style={styles.linkItem}
                onPress={() => router.push('/(activity)/notifications' as any)}
                accessibilityRole="button"
              >
                <View style={styles.linkItemIcon}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
                  </Svg>
                </View>
                <AppText style={styles.linkItemText}>Notifications</AppText>
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Path d="m9 18 6-6-6-6" />
                </Svg>
              </Pressable>

              <Pressable
                style={styles.linkItem}
                onPress={() => router.push('/(profile)/help' as any)}
                accessibilityRole="button"
              >
                <View style={styles.linkItemIcon}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Circle cx="12" cy="12" r="9" />
                    <Path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17h.01" />
                  </Svg>
                </View>
                <AppText style={styles.linkItemText}>Help & support</AppText>
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Path d="m9 18 6-6-6-6" />
                </Svg>
              </Pressable>
            </View>
          </View>

          {/* Logout button */}
          <Pressable style={styles.logoutButton} onPress={handleLogout} accessibilityRole="button">
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#B01E2E" strokeWidth={1.8}>
              <Path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l-5-5 5-5M5 12h11" />
            </Svg>
            <AppText style={styles.logoutButtonText}>Log out</AppText>
          </Pressable>

          {/* Footer */}
          <AppText style={styles.footer}>Sondhan v1.0 · Find blood. Save lives.</AppText>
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
    fontFamily: 'Manrope_700Bold',
    color: colors.navy,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.surface,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    padding: 20,
    paddingTop: 4,
    paddingBottom: 32,
    gap: 18,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 999,
    backgroundColor: '#FDECEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 24,
    color: '#B01E2E',
  },
  bloodGroupBadgeSmall: {
    position: 'absolute',
    right: -6,
    bottom: -4,
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeSmallText: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 11,
    color: colors.surface,
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    fontSize: 20,
    fontFamily: 'Manrope_700Bold',
    color: colors.navy,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  verifiedText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2E9D65',
  },
  memberSince: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  editButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  availabilityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  availabilityCardActive: {
    backgroundColor: '#F3FAF6',
    borderColor: '#BFE3CF',
  },
  availabilityIcon: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: '#E6F5ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  availabilityIconActive: {
    backgroundColor: 'transparent',
  },
  availabilityContent: {
    flex: 1,
    gap: 2,
  },
  availabilityTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  availabilityTitleActive: {
    color: '#155C39',
  },
  availabilitySubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  toggle: {
    width: 44,
    height: 24,
    borderRadius: 999,
    backgroundColor: '#CBD5E1',
    padding: 2,
    justifyContent: 'center',
  },
  toggleOn: {
    backgroundColor: '#2E9D65',
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleThumbOn: {
    alignSelf: 'flex-end',
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  list: {
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  listItemContent: {
    flex: 1,
    gap: 2,
  },
  listItemLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  listItemValue: {
    fontSize: 15,
    color: colors.navy,
  },
  privateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    gap: 4,
  },
  privateBadgeText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748B',
  },
  visibleBadge: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.navy,
  },
  visibleBadgeText: {
    color: colors.navy,
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  linkItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkItemText: {
    flex: 1,
    fontSize: 15,
    color: colors.navy,
  },
  linkItemCount: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  linkItemCountText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 8,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#B01E2E',
  },
  footer: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
