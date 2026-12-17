import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet } from 'react-native';

import type { Dispute } from '@/features/admin/admin-api';
import { AppCard, AppText, EmptyState, LoadingState, PrimaryButton, SecondaryButton } from '@/components/ui';
import { AdminForm, ReasonInput } from '@/features/admin/admin-form';
import { formatDate } from '@/features/admin/admin-rules';
import { useDecideDispute, useDisputes } from '@/features/admin/use-admin';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { spacing } from '@/theme';

/** Lets an admin decide whether a disputed donation took place. */
export default function DisputeReviewScreen() {
  const { requestId } = useLocalSearchParams<{ requestId: string }>();
  const { data: disputes, isLoading } = useDisputes();
  const dispute = disputes?.find((item) => item.requestId === requestId);

  if (!dispute) {
    return (
      <AdminForm title="Disputed donation">
        {isLoading ? <LoadingState /> : <EmptyState title="This dispute is no longer open" />}
      </AdminForm>
    );
  }
  return <DecisionForm dispute={dispute} />;
}

function DecisionForm({ dispute }: { dispute: Dispute }) {
  const router = useRouter();
  const decision = useDecideDispute();
  const [reason, setReason] = useState('');
  const cannotDecide = !reason.trim() || decision.isPending;

  const decide = (approved: boolean) =>
    decision.mutate(
      { requestId: dispute.requestId, approved, reason: reason.trim() },
      { onSuccess: () => router.back() }
    );

  const confirm = (title: string, message: string, approved: boolean) =>
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Yes', onPress: () => decide(approved) },
    ]);

  const confirmApproval = () =>
    confirm('Confirm this donation?', `It counts for ${dispute.donorName}, who also gets the points for it.`, true);

  const confirmRejection = () =>
    confirm(
      'Reject this donation?',
      dispute.closesWhenRejected
        ? 'It does not count, and the blood request is closed.'
        : 'It does not count, and the blood request opens again for other donors.',
      false
    );

  return (
    <AdminForm title="Disputed donation" error={decision.error}>
      <AppCard style={styles.card}>
        <AppText variant="h3">
          {dispute.donorName} for {dispute.requesterName}
        </AppText>
        <AppText variant="bodySmall" color="textSecondary">
          {formatBloodGroup(dispute.bloodGroup)}
          {dispute.donatedAtEpochMs ? ` · reported as donated on ${formatDate(dispute.donatedAtEpochMs)}` : ''}
        </AppText>
      </AppCard>
      <Statement title={`${dispute.requesterName} (requester) says`} text={dispute.reason} />
      <Statement title={`${dispute.donorName} (donor) wrote`} text={dispute.donorNotes} />
      <ReasonInput value={reason} onChange={setReason} helperText="Both people will read this." />
      <PrimaryButton
        label="Confirm donation"
        onPress={confirmApproval}
        loading={decision.isPending}
        disabled={cannotDecide}
        fullWidth
      />
      <SecondaryButton label="Reject donation" onPress={confirmRejection} disabled={cannotDecide} fullWidth />
    </AdminForm>
  );
}

function Statement({ title, text }: { title: string; text: string | null | undefined }) {
  return (
    <AppCard style={styles.card}>
      <AppText variant="bodySmall" color="textSecondary">
        {title}
      </AppText>
      <AppText>{text || 'Nothing'}</AppText>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs,
  },
});
