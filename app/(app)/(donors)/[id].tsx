import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  AppCard,
  AppText,
  Avatar,
  BloodGroupBadge,
  ErrorState,
  LoadingState,
  PrimaryButton,
  ScreenContainer,
  StatusBadge,
} from '@/components/ui';
import { colors, spacing } from '@/theme';

/**
 * Donor Profile Detail Screen
 *
 * Shows privacy-safe donor information:
 * - Name, avatar, verification status
 * - Blood group and availability
 * - Location (city/district only)
 * - Last donation date
 * - Contact/messaging action
 *
 * Route: /(donors)/[id]
 */
export default function DonorProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  // TODO: Replace with real API call
  const isLoading = false;
  const error = null;
  const donor = MOCK_DONOR_PROFILE;

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading donor profile..." />
      </ScreenContainer>
    );
  }

  if (error || !donor) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Profile unavailable"
          description="Could not load donor profile. Please try again."
          onRetry={() => {
            /* TODO: Retry API call */
          }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scroll contentContainerStyle={styles.content}>
      {/* Header with Back Button */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <AppText variant="body" color="textSecondary">
            ← Back
          </AppText>
        </Pressable>
      </View>

      {/* Profile Card */}
      <AppCard style={styles.profileCard}>
        {/* Avatar and Name Section */}
        <View style={styles.avatarSection}>
          <Avatar name={donor.name} verified={donor.verified} size="lg" />
          <View style={styles.nameSection}>
            <View style={styles.nameRow}>
              <AppText variant="h1" style={styles.donorName}>
                {donor.name}
              </AppText>
              {donor.verified && (
                <StatusBadge label="Verified" tone="success" />
              )}
            </View>
            <BloodGroupBadge bloodGroup={donor.bloodGroup} size="default" />
          </View>
        </View>

        {/* Info Sections */}
        <View style={styles.infoSection}>
          <InfoRow label="Location" value={donor.location} icon="📍" />
          <InfoRow
            label="Availability"
            value={donor.isAvailable ? 'Available' : 'Not available'}
            icon="🩸"
            valueColor={donor.isAvailable ? 'success' : 'textSecondary'}
          />
          {donor.lastDonationDate && (
            <InfoRow
              label="Last donation"
              value={formatDate(donor.lastDonationDate)}
              icon="📅"
            />
          )}
          {donor.distance && (
            <InfoRow label="Distance" value={`${donor.distance} away`} icon="📏" />
          )}
          {donor.totalDonations !== undefined && (
            <InfoRow
              label="Total donations"
              value={String(donor.totalDonations)}
              icon="🏆"
            />
          )}
        </View>

        {/* Bio/Message Section (if available) */}
        {donor.bio && (
          <View style={styles.bioSection}>
            <AppText variant="body" color="textSecondary">
              About
            </AppText>
            <AppText variant="body">{donor.bio}</AppText>
          </View>
        )}
      </AppCard>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <PrimaryButton
          label="Send message"
          onPress={() => {
            /* TODO: Navigate to chat */
          }}
          fullWidth
        />
        <AppText variant="bodySmall" color="textSecondary" style={styles.privacyNote}>
          Contact information will be shared only after the donor accepts your request
        </AppText>
      </View>
    </ScreenContainer>
  );
}

/** Info Row Component */
function InfoRow({
  label,
  value,
  icon,
  valueColor = 'textPrimary',
}: {
  label: string;
  value: string;
  icon?: string;
  valueColor?: 'textPrimary' | 'textSecondary' | 'success' | 'error';
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoLabel}>
        {icon && <AppText style={styles.infoIcon}>{icon}</AppText>}
        <AppText variant="body" color="textSecondary">
          {label}
        </AppText>
      </View>
      <AppText variant="body" color={valueColor} style={styles.infoValue}>
        {value}
      </AppText>
    </View>
  );
}

/** Format date helper */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 30) {
    return `${diffDays} days ago`;
  } else if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  } else {
    return date.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
    });
  }
}

/** Mock Data - Will be replaced with real API */
const MOCK_DONOR_PROFILE = {
  id: '1',
  name: 'Ahmed Hassan',
  bloodGroup: 'A_POSITIVE',
  verified: true,
  isAvailable: true,
  location: 'Dhanmondi, Dhaka',
  distance: '2.3 km',
  lastDonationDate: '2024-01-15',
  totalDonations: 8,
  bio: 'Regular blood donor. Happy to help in emergencies.',
};

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    padding: spacing.base,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginBottom: spacing.xs,
  },
  backButton: {
    padding: spacing.xs,
    marginLeft: -spacing.xs,
  },
  profileCard: {
    gap: spacing.lg,
  },
  avatarSection: {
    alignItems: 'center',
    gap: spacing.base,
  },
  nameSection: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  donorName: {
    textAlign: 'center',
  },
  infoSection: {
    gap: spacing.base,
    paddingTop: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border,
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
  bioSection: {
    gap: spacing.sm,
    paddingTop: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actions: {
    gap: spacing.sm,
  },
  privacyNote: {
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
