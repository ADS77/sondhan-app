import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import {
  AppCard,
  AppText,
  Avatar,
  BloodGroupBadge,
  ErrorState,
  ScreenContainer,
  SecondaryButton,
  StatCard,
  StatusBadge,
} from '@/components/ui';
import { useSessionStore } from '@/stores/session-store';
import { colors, radii, spacing } from '@/theme';

/**
 * Profile Screen
 *
 * Enhanced profile with:
 * - Avatar and verification badge
 * - Blood group badge
 * - Availability toggle
 * - Donation statistics
 * - Personal information
 * - Activity sections
 * - Settings menu
 * - Logout button
 *
 * Route: /(profile)/
 */
export default function ProfileScreen() {
  const profile = useSessionStore((state) => state.profile);
  const refreshProfile = useSessionStore((state) => state.refreshProfile);
  const signOut = useSessionStore((state) => state.signOut);

  const [isAvailable, setIsAvailable] = useState(profile?.isAvailable ?? true);
  const [signingOut, setSigningOut] = useState(false);

  const handleToggleAvailability = () => {
    setIsAvailable((prev) => !prev);
    // TODO: Call API to update availability
  };

  const handleLogout = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => {
          setSigningOut(true);
          void signOut().finally(() => setSigningOut(false));
        },
      },
    ]);
  };

  if (!profile) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Profile unavailable"
          description="Could not load your profile. Check your connection and try again."
          onRetry={() => void refreshProfile()}
        />
      </ScreenContainer>
    );
  }

  const fullName = `${profile.firstName} ${profile.lastName}`.trim();
  const locationText = [profile.location?.city, profile.location?.district]
    .filter(Boolean)
    .join(', ');

  return (
    <ScreenContainer scroll contentContainerStyle={styles.content}>
      {/* Profile Header with Avatar */}
      <View style={styles.profileHeader}>
        <Avatar
          name={fullName}
          imageUrl={profile.imageUrl ?? undefined}
          verified={profile.isVerified}
          size="lg"
        />
        <View style={styles.profileInfo}>
          <AppText variant="h1" style={styles.profileName}>
            {fullName}
          </AppText>
          {locationText && (
            <AppText variant="body" color="textSecondary">
              📍 {locationText}
            </AppText>
          )}
          <View style={styles.badgeRow}>
            <BloodGroupBadge bloodGroup={profile.bloodGroup} size="sm" />
            {profile.isVerified && <StatusBadge label="Verified" tone="success" />}
          </View>
        </View>
        <Pressable
          onPress={() => {
            /* TODO: Navigate to edit profile */
          }}
          style={styles.editButton}
          accessibilityRole="button"
          accessibilityLabel="Edit profile"
        >
          <AppText variant="body" color="primary" style={styles.editText}>
            Edit
          </AppText>
        </Pressable>
      </View>

      {/* Availability Card */}
      <AppCard style={styles.availabilityCard}>
        <View style={styles.availabilityRow}>
          <View style={styles.availabilityInfo}>
            <AppText variant="h3">Availability</AppText>
            <AppText variant="bodySmall" color="textSecondary">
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

        {profile.lastDonationDate && (
          <View style={styles.lastDonationRow}>
            <AppText variant="bodySmall" color="textSecondary">
              Last donation:{' '}
              {new Date(profile.lastDonationDate).toLocaleDateString('en-GB', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </AppText>
          </View>
        )}
      </AppCard>

      {/* Personal Information */}
      <AppCard style={styles.infoCard}>
        <AppText variant="h2" style={styles.sectionTitle}>
          Personal Information
        </AppText>
        <View style={styles.infoGrid}>
          {profile.email && <InfoRow label="Email" value={profile.email} icon="📧" />}
          {profile.phone && <InfoRow label="Phone" value={profile.phone} icon="📱" />}
          {locationText && <InfoRow label="Location" value={locationText} icon="📍" />}
          {profile.memberSince && (
            <InfoRow
              label="Member since"
              value={new Date(profile.memberSince).toLocaleDateString('en-GB', {
                year: 'numeric',
                month: 'long',
              })}
              icon="📅"
            />
          )}
        </View>
      </AppCard>

      {/* Activity Section */}
      <View style={styles.activitySection}>
        <AppText variant="h2" style={styles.sectionTitle}>
          Activity
        </AppText>
        <View style={styles.statsRow}>
          <StatCard
            value={String(profile.totalDonations ?? 0)}
            label="Donations"
            icon={<AppText style={styles.statIcon}>🩸</AppText>}
          />
          <StatCard
            value={String((profile.totalDonations ?? 0) * 3)}
            label="Lives saved"
            icon={<AppText style={styles.statIcon}>❤️</AppText>}
          />
          <StatCard
            value="12"
            label="Requests"
            icon={<AppText style={styles.statIcon}>📋</AppText>}
          />
        </View>

        <View style={styles.activityLinks}>
          <ActivityLink
            icon="📊"
            label="View dashboard"
            onPress={() => router.push('/(activity)')}
          />
          <ActivityLink
            icon="📋"
            label="My requests"
            onPress={() => router.push('/(requests)')}
          />
          <ActivityLink
            icon="🩸"
            label="Donation history"
            onPress={() => {
              /* TODO: Navigate to donation history */
            }}
          />
        </View>
      </View>

      {/* Settings Section */}
      <View style={styles.settingsSection}>
        <AppText variant="h2" style={styles.sectionTitle}>
          Settings
        </AppText>
        <AppCard style={styles.settingsCard}>
          <SettingsItem icon="🔔" label="Notifications" onPress={() => {}} />
          <SettingsItem icon="🔒" label="Privacy" onPress={() => {}} />
          <SettingsItem icon="🛡️" label="Security" onPress={() => {}} />
          <SettingsItem icon="❓" label="Help & Support" onPress={() => {}} />
          <SettingsItem icon="👥" label="Community" onPress={() => {}} />
          <SettingsItem icon="ℹ️" label="About" onPress={() => {}} />
        </AppCard>
      </View>

      {/* Logout Button */}
      <SecondaryButton
        label="Sign out"
        onPress={handleLogout}
        loading={signingOut}
        fullWidth
        style={styles.logoutButton}
      />
    </ScreenContainer>
  );
}

/** Info Row Component */
function InfoRow({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoLabel}>
        <AppText style={styles.infoIcon}>{icon}</AppText>
        <AppText variant="bodySmall" color="textSecondary">
          {label}
        </AppText>
      </View>
      <AppText variant="body" style={styles.infoValue}>
        {value}
      </AppText>
    </View>
  );
}

/** Activity Link Component */
function ActivityLink({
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
      style={({ pressed }) => [styles.activityLink, pressed && styles.activityLinkPressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={styles.activityLinkContent}>
        <AppText style={styles.activityIcon}>{icon}</AppText>
        <AppText variant="body">{label}</AppText>
      </View>
      <AppText style={styles.chevron}>›</AppText>
    </Pressable>
  );
}

/** Settings Item Component */
function SettingsItem({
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
      style={({ pressed }) => [styles.settingsItem, pressed && styles.settingsItemPressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={styles.settingsItemContent}>
        <AppText style={styles.settingsIcon}>{icon}</AppText>
        <AppText variant="body">{label}</AppText>
      </View>
      <AppText style={styles.chevron}>›</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    padding: spacing.base,
    paddingBottom: spacing.xxl,
  },
  profileHeader: {
    alignItems: 'center',
    gap: spacing.base,
    paddingVertical: spacing.base,
  },
  profileInfo: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  profileName: {
    textAlign: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  editButton: {
    position: 'absolute',
    top: spacing.base,
    right: spacing.base,
    padding: spacing.xs,
  },
  editText: {
    fontWeight: '600',
  },
  availabilityCard: {
    gap: spacing.base,
  },
  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
  },
  availabilityInfo: {
    flex: 1,
    gap: spacing.xs,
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
  lastDonationRow: {
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  infoCard: {
    gap: spacing.base,
  },
  sectionTitle: {
    marginBottom: spacing.xs,
  },
  infoGrid: {
    gap: spacing.base,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.base,
  },
  infoLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  infoIcon: {
    fontSize: 16,
  },
  infoValue: {
    fontWeight: '600',
    textAlign: 'right',
  },
  activitySection: {
    gap: spacing.base,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statIcon: {
    fontSize: 20,
  },
  activityLinks: {
    gap: spacing.xs,
  },
  activityLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activityLinkPressed: {
    opacity: 0.7,
    backgroundColor: colors.background,
  },
  activityLinkContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  activityIcon: {
    fontSize: 20,
  },
  chevron: {
    fontSize: 24,
    color: colors.textSecondary,
  },
  settingsSection: {
    gap: spacing.base,
  },
  settingsCard: {
    padding: 0,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingsItemPressed: {
    backgroundColor: colors.background,
  },
  settingsItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  settingsIcon: {
    fontSize: 20,
  },
  logoutButton: {
    marginTop: spacing.base,
  },
});
