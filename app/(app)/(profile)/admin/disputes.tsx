import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';

import { AppCard, AppText } from '@/components/ui';
import { AdminList } from '@/features/admin/admin-list';
import { formatDate } from '@/features/admin/admin-rules';
import { useDisputes } from '@/features/admin/use-admin';

/** Donations that the donor reported and the requester disputes, longest waiting first. */
export default function DisputesScreen() {
  const router = useRouter();
  const disputes = useDisputes();

  return (
    <AdminList
      title="Disputed donations"
      emptyTitle="No disputes"
      query={disputes}
      getKey={(dispute) => dispute.requestId}
      renderItem={(dispute) => (
        <Pressable
          onPress={() => router.push(`/(profile)/admin/dispute/${dispute.requestId}` as any)}
          accessibilityRole="button"
        >
          <AppCard>
            <AppText variant="h3">
              {dispute.donorName} for {dispute.requesterName}
            </AppText>
            {dispute.reason && <AppText numberOfLines={2}>{dispute.reason}</AppText>}
            {dispute.disputedAtEpochMs && (
              <AppText variant="bodySmall" color="textSecondary">
                Disputed on {formatDate(dispute.disputedAtEpochMs)}
              </AppText>
            )}
          </AppCard>
        </Pressable>
      )}
    />
  );
}
