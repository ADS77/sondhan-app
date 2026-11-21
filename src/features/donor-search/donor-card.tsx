import { StyleSheet, View } from 'react-native';

import type { DonorSearchDocument } from '@/api/schemas';
import { AppCard, AppText, StatusBadge } from '@/components/ui';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { colors, spacing } from '@/theme';

type DonorCardProps = {
  donor: DonorSearchDocument;
  distance?: number;
};

/**
 * Card displaying donor information from search results.
 * Does NOT show exact coordinates (privacy requirement).
 */
export function DonorCard({ donor, distance }: DonorCardProps) {
  const bloodGroup = formatBloodGroup(donor.bloodGroup);
  const city = donor.location?.city;
  const district = donor.location?.district;
  const locationText = [city, district].filter(Boolean).join(', ');

  return (
    <AppCard style={styles.card}>
      <View style={styles.header}>
        <View style={styles.nameBlock}>
          <View style={styles.nameRow}>
            <AppText variant="h3" style={styles.name}>
              {donor.name}
            </AppText>
            {bloodGroup ? (
              <View style={styles.bloodGroupBadge}>
                <AppText variant="body" color="primary" style={styles.bloodGroupText}>
                  {bloodGroup}
                </AppText>
              </View>
            ) : null}
          </View>
          {locationText ? (
            <AppText variant="body" color="textSecondary">
              {locationText}
            </AppText>
          ) : null}
        </View>

        <View style={styles.badges}>
          {donor.isVerified ? (
            <StatusBadge label="Verified" tone="success" />
          ) : null}
          {donor.isAvailable ? (
            <StatusBadge label="Available" tone="info" />
          ) : (
            <StatusBadge label="Unavailable" tone="neutral" />
          )}
        </View>
      </View>

      <View style={styles.footer}>
        {distance !== undefined ? (
          <View style={styles.footerItem}>
            <AppText variant="bodySmall" color="textSecondary">
              Distance
            </AppText>
            <AppText variant="body" numeric>
              {distance < 1 ? '< 1' : Math.round(distance)} km
            </AppText>
          </View>
        ) : null}

        {donor.lastDonationDate ? (
          <View style={styles.footerItem}>
            <AppText variant="bodySmall" color="textSecondary">
              Last donation
            </AppText>
            <AppText variant="body">
              {new Date(donor.lastDonationDate).toLocaleDateString('en-GB', {
                year: 'numeric',
                month: 'short',
              })}
            </AppText>
          </View>
        ) : null}
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.base,
  },
  header: {
    gap: spacing.sm,
  },
  nameBlock: {
    gap: spacing.xs,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    flex: 1,
  },
  bloodGroupBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 6,
  },
  bloodGroupText: {
    fontWeight: '600',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerItem: {
    gap: spacing.xs,
  },
});
