import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
  AppCard,
  AppText,
  Avatar,
  BloodGroupBadge,
  FAB,
  ScreenContainer,
  StatCard,
  StatusBadge,
} from '@/components/ui';
import { useUnreadNotificationCount } from '@/features/notifications/use-notifications';
import { useSessionStore } from '@/stores/session-store';
import { colors, radii, spacing } from '@/theme';

export default function HomeScreen() {
  const profile = useSessionStore((state) => state.profile);
  const [isAvailable, setIsAvailable] = useState(profile?.isAvailable ?? true);

  // Fetch unread notification count with polling
  const { data: unreadCount = 0 } = useUnreadNotificationCount(true);

  const firstName = profile?.firstName ?? 'there';
  const city = profile?.location?.city ?? 'Dhaka';
  const fullName = profile ? `${profile.firstName} ${profile.lastName}`.trim() : '';

  // Toggle availability (will be connected to API later)
  const handleToggleAvailability = () => {
    setIsAvailable((prev) => !prev);
    // TODO: Call API to update availability
  };

  return (
    <>
      <ScreenContainer scroll contentContainerStyle={styles.content}>
        {/* Header: Greeting + Location + Notification */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.greetingSection}>
              <AppText variant="h1">Hello, {firstName}!</AppText>
              <AppText variant="body" color="textSecondary">
                📍 {city}
              </AppText>
            </View>
            <Pressable
              style={styles.notificationButton}
              onPress={() => router.push('/(activity)/notifications')}
              accessibilityLabel={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
              accessibilityRole="button"
            >
              <AppText style={styles.notificationIcon}>🔔</AppText>
              {/* Badge for unread count */}
              {unreadCount > 0 && (
                <View style={styles.notificationBadge}>
                  <AppText style={styles.notificationBadgeText}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </AppText>
                </View>
              )}
            </Pressable>
          </View>
        </View>

        {/* Availability Status Card */}
        <AppCard style={styles.availabilityCard}>
          <View style={styles.availabilityRow}>
            <View style={styles.availabilityInfo}>
              <View style={styles.availabilityHeader}>
                <StatusBadge
                  label={isAvailable ? 'Available' : 'Not available'}
                  tone={isAvailable ? 'success' : 'neutral'}
                />
                <BloodGroupBadge bloodGroup={profile?.bloodGroup} size="sm" />
              </View>
              <AppText variant="bodySmall" color="textSecondary" style={styles.availabilityText}>
                {isAvailable
                  ? 'You are visible to people looking for donors'
                  : 'You are hidden from donor search'}
              </AppText>
            </View>
            <Pressable
              onPress={handleToggleAvailability}
              style={styles.switchContainer}
              accessibilityRole="switch"
              accessibilityState={{ checked: isAvailable }}
            >
              <View style={[styles.switchTrack, isAvailable && styles.switchTrackActive]}>
                <View style={[styles.switchThumb, isAvailable && styles.switchThumbActive]} />
              </View>
            </Pressable>
          </View>
        </AppCard>

        {/* CTA Section: Need Blood Urgently */}
        <Pressable
          style={styles.urgentCTA}
          onPress={() => {
            /* TODO: Navigate to create request */
          }}
          accessibilityRole="button"
          accessibilityLabel="Create urgent blood request"
        >
          <View style={styles.urgentCTAContent}>
            <AppText variant="h2" color="surface">
              Need blood urgently?
            </AppText>
            <AppText variant="body" color="surface" style={styles.urgentCTASubtext}>
              Create a request and find donors nearby
            </AppText>
          </View>
          <AppText style={styles.urgentCTAIcon}>→</AppText>
        </Pressable>

        {/* Quick Actions Grid */}
        <View style={styles.quickActions}>
          <AppText variant="h2" style={styles.sectionTitle}>
            Quick actions
          </AppText>
          <View style={styles.quickActionsGrid}>
            <QuickActionTile
              icon="🔍"
              label="Find donors"
              onPress={() => router.push('/(donors)')}
            />
            <QuickActionTile
              icon="📋"
              label="My requests"
              onPress={() => router.push('/(requests)')}
            />
            <QuickActionTile
              icon="📊"
              label="Activity"
              onPress={() => router.push('/(activity)')}
            />
            <QuickActionTile
              icon="💬"
              label="Messages"
              onPress={() => {
                /* TODO: Navigate to chat */
              }}
            />
          </View>
        </View>

        {/* Your Impact Stats */}
        <View style={styles.impactSection}>
          <AppText variant="h2" style={styles.sectionTitle}>
            Your impact
          </AppText>
          <View style={styles.statsGrid}>
            <StatCard
              value={String(profile?.totalDonations ?? 0)}
              label="Donations"
              icon={<AppText style={styles.statIcon}>🩸</AppText>}
            />
            <StatCard
              value="8"
              label="Lives saved"
              icon={<AppText style={styles.statIcon}>❤️</AppText>}
            />
            <StatCard
              value="4"
              label="Active requests"
              icon={<AppText style={styles.statIcon}>📌</AppText>}
            />
          </View>
        </View>

        {/* Donors Near You (Horizontal Scroll) */}
        <View style={styles.donorsSection}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2">Donors near you</AppText>
            <Pressable onPress={() => router.push('/(donors)')}>
              <AppText variant="body" color="primary" style={styles.seeAllLink}>
                See all →
              </AppText>
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.donorsScroll}
          >
            {/* Mock donor cards - will be replaced with real data */}
            {MOCK_NEARBY_DONORS.map((donor) => (
              <DonorMiniCard key={donor.id} donor={donor} />
            ))}
          </ScrollView>
        </View>

        {/* Active Requests Near You */}
        <View style={styles.requestsSection}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2">Active requests nearby</AppText>
            <Pressable onPress={() => router.push('/(requests)')}>
              <AppText variant="body" color="primary" style={styles.seeAllLink}>
                See all →
              </AppText>
            </Pressable>
          </View>
          <View style={styles.requestsList}>
            {/* Mock request cards - will be replaced with real data */}
            {MOCK_NEARBY_REQUESTS.map((request) => (
              <NearbyRequestCard key={request.id} request={request} />
            ))}
          </View>
        </View>
      </ScreenContainer>

      {/* FAB for Create Request */}
      <FAB
        icon={<AppText style={styles.fabIcon}>+</AppText>}
        label="Request blood"
        onPress={() => {
          /* TODO: Navigate to create request */
        }}
        position="bottom-right"
      />
    </>
  );
}

/** Quick Action Tile Component */
function QuickActionTile({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.quickActionTile, pressed && styles.quickActionTilePressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <AppText style={styles.quickActionIcon}>{icon}</AppText>
      <AppText variant="bodySmall" color="textPrimary" style={styles.quickActionLabel}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** Mini Donor Card Component */
function DonorMiniCard({ donor }: { donor: (typeof MOCK_NEARBY_DONORS)[0] }) {
  return (
    <Pressable style={styles.donorMiniCard} accessibilityRole="button">
      <Avatar name={donor.name} verified={donor.verified} size="default" />
      <View style={styles.donorMiniInfo}>
        <AppText variant="body" numberOfLines={1} style={styles.donorMiniName}>
          {donor.name}
        </AppText>
        <BloodGroupBadge bloodGroup={donor.bloodGroup} size="sm" />
        <AppText variant="bodySmall" color="textSecondary">
          {donor.distance}
        </AppText>
      </View>
    </Pressable>
  );
}

/** Nearby Request Card Component */
function NearbyRequestCard({ request }: { request: (typeof MOCK_NEARBY_REQUESTS)[0] }) {
  return (
    <Pressable style={styles.nearbyRequestCard} accessibilityRole="button">
      <View style={styles.nearbyRequestHeader}>
        <BloodGroupBadge bloodGroup={request.bloodGroup} size="default" />
        <StatusBadge label={request.urgent ? 'Urgent' : 'Active'} tone="error" />
      </View>
      <AppText variant="body" numberOfLines={1}>
        {request.hospital}
      </AppText>
      <AppText variant="bodySmall" color="textSecondary" numberOfLines={1}>
        {request.location} • {request.distance}
      </AppText>
      <AppText variant="bodySmall" color="textSecondary">
        {request.units} {request.units === 1 ? 'unit' : 'units'} needed
      </AppText>
    </Pressable>
  );
}

/** Mock Data - Will be replaced with real API data */
const MOCK_NEARBY_DONORS = [
  { id: '1', name: 'Ahmed Hassan', bloodGroup: 'A_POSITIVE', distance: '2.3 km', verified: true },
  { id: '2', name: 'Fatima Khan', bloodGroup: 'B_POSITIVE', distance: '3.1 km', verified: false },
  { id: '3', name: 'Rashid Ali', bloodGroup: 'O_POSITIVE', distance: '4.5 km', verified: true },
  { id: '4', name: 'Nadia Islam', bloodGroup: 'AB_POSITIVE', distance: '5.2 km', verified: true },
];

const MOCK_NEARBY_REQUESTS = [
  {
    id: '1',
    bloodGroup: 'A_POSITIVE',
    units: 2,
    hospital: 'Dhaka Medical College Hospital',
    location: 'Shahbagh, Dhaka',
    distance: '1.8 km',
    urgent: true,
  },
  {
    id: '2',
    bloodGroup: 'O_NEGATIVE',
    units: 1,
    hospital: 'Square Hospital',
    location: 'Panthapath, Dhaka',
    distance: '3.5 km',
    urgent: false,
  },
];

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingTop: spacing.base,
    paddingBottom: 100, // Space for FAB
    paddingHorizontal: spacing.base,
  },
  header: {
    gap: spacing.sm,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greetingSection: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  notificationButton: {
    position: 'relative',
    padding: spacing.xs,
  },
  notificationIcon: {
    fontSize: 24,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: colors.error,
    borderRadius: radii.full,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textInverse,
  },
  availabilityCard: {
    padding: spacing.base,
  },
  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
  },
  availabilityInfo: {
    flex: 1,
    gap: spacing.sm,
  },
  availabilityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  availabilityText: {
    marginTop: spacing.xs / 2,
  },
  switchContainer: {
    padding: spacing.xs,
  },
  switchTrack: {
    width: 52,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.textDisabled,
    padding: 2,
    justifyContent: 'center',
  },
  switchTrackActive: {
    backgroundColor: colors.success,
  },
  switchThumb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    transform: [{ translateX: 0 }],
  },
  switchThumbActive: {
    transform: [{ translateX: 20 }],
  },
  urgentCTA: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.base,
  },
  urgentCTAContent: {
    flex: 1,
    gap: spacing.xs,
  },
  urgentCTASubtext: {
    opacity: 0.9,
  },
  urgentCTAIcon: {
    fontSize: 24,
    color: colors.surface,
  },
  quickActions: {
    gap: spacing.sm,
  },
  sectionTitle: {
    marginBottom: spacing.xs,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  quickActionTile: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.base,
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 80,
    justifyContent: 'center',
  },
  quickActionTilePressed: {
    opacity: 0.7,
    backgroundColor: colors.background,
  },
  quickActionIcon: {
    fontSize: 28,
  },
  quickActionLabel: {
    textAlign: 'center',
    fontWeight: '600',
  },
  impactSection: {
    gap: spacing.sm,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statIcon: {
    fontSize: 20,
  },
  donorsSection: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seeAllLink: {
    fontWeight: '600',
  },
  donorsScroll: {
    gap: spacing.sm,
    paddingRight: spacing.base,
  },
  donorMiniCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.base,
    width: 140,
    alignItems: 'center',
    gap: spacing.sm,
  },
  donorMiniInfo: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.xs / 2,
  },
  donorMiniName: {
    textAlign: 'center',
    fontWeight: '600',
  },
  requestsSection: {
    gap: spacing.sm,
  },
  requestsList: {
    gap: spacing.sm,
  },
  nearbyRequestCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.base,
    gap: spacing.xs,
  },
  nearbyRequestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs / 2,
  },
  fabIcon: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textInverse,
  },
});
