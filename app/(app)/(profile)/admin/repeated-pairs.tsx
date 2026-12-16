import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AppCard, AppText, SecondaryButton } from '@/components/ui';
import { AdminList } from '@/features/admin/admin-list';
import { formatDate } from '@/features/admin/admin-rules';
import { useRepeatedPairs } from '@/features/admin/use-admin';
import { spacing } from '@/theme';

/** Donors who donated more than once for the same requester. */
export default function RepeatedPairsScreen() {
  const router = useRouter();
  const pairs = useRepeatedPairs();
  const openPoints = (userId: string) => router.push(`/(profile)/admin/person/${userId}` as any);

  return (
    <AdminList
      title="Repeated donations"
      intro="The same donor and requester more than once within a year. Often they are family, but it can also mean that donations were made up."
      emptyTitle="No repeated donations"
      query={pairs}
      getKey={(pair) => `${pair.donorId}:${pair.requesterId}`}
      renderItem={(pair) => (
        <AppCard style={styles.card}>
          <AppText variant="h3">
            {pair.donorName} donated {pair.donations} times for {pair.requesterName}
          </AppText>
          <AppText variant="bodySmall" color="textSecondary">
            Last time on {formatDate(pair.lastDonatedAtEpochMs)}
          </AppText>
          <SecondaryButton label="Donor's points" onPress={() => openPoints(pair.donorId)} fullWidth />
          <SecondaryButton label="Requester's points" onPress={() => openPoints(pair.requesterId)} fullWidth />
        </AppCard>
      )}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
});
