import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import type { AccountStatus, Suspension } from '@/features/admin/admin-api';
import { AppCard, AppText, ErrorState, LoadingState, PrimaryButton, StatusBadge } from '@/components/ui';
import { AdminForm, ReasonInput } from '@/features/admin/admin-form';
import { formatDate } from '@/features/admin/admin-rules';
import { useAccountStatus, useChangeSuspension } from '@/features/admin/use-admin';
import { spacing } from '@/theme';

/** Suspends someone's account, or lifts that again. */
export default function AccountScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const account = useAccountStatus(userId);

  if (!account.data) {
    return (
      <AdminForm title="Account">
        {account.isLoading ? (
          <LoadingState />
        ) : (
          <ErrorState title="Could not load this account" onRetry={() => void account.refetch()} />
        )}
      </AdminForm>
    );
  }
  return <SuspensionForm account={account.data} />;
}

function SuspensionForm({ account }: { account: AccountStatus }) {
  const change = useChangeSuspension();
  const [reason, setReason] = useState('');

  const save = () =>
    change.mutate(
      { userId: account.userId, suspend: !account.suspended, reason: reason.trim() },
      { onSuccess: () => setReason('') },
    );

  return (
    <AdminForm title="Account" error={change.error}>
      <AppCard style={styles.card}>
        <AppText variant="h2">{account.name}</AppText>
        <StatusBadge
          label={account.suspended ? 'Suspended' : 'Active'}
          tone={account.suspended ? 'error' : 'success'}
        />
        <AppText color="textSecondary">
          {account.suspended
            ? 'Lifting the suspension lets them sign in and be found again. What was cancelled stays cancelled.'
            : 'Suspending signs them out, hides them from donor search, cancels their open blood requests and withdraws them from requests they accepted. Donations waiting for an answer stay as they are.'}
        </AppText>
      </AppCard>
      <ReasonInput
        value={reason}
        onChange={setReason}
        helperText={account.suspended ? 'Only for admins.' : 'The person reads this when they try to sign in.'}
      />
      <PrimaryButton
        label={account.suspended ? 'Lift suspension' : 'Suspend account'}
        onPress={save}
        loading={change.isPending}
        disabled={!reason.trim()}
        fullWidth
      />
      {account.history.map((suspension) => (
        <SuspensionCard key={suspension.id} suspension={suspension} />
      ))}
    </AdminForm>
  );
}

function SuspensionCard({ suspension }: { suspension: Suspension }) {
  return (
    <AppCard style={styles.card}>
      <AppText>{suspension.reason}</AppText>
      <AppText variant="bodySmall" color="textSecondary">
        Suspended by {suspension.suspendedBy} on {formatDate(suspension.suspendedAtEpochMs)}
      </AppText>
      {suspension.liftedAtEpochMs && (
        <AppText variant="bodySmall" color="textSecondary">
          Lifted by {suspension.liftedBy} on {formatDate(suspension.liftedAtEpochMs)}: {suspension.liftReason}
        </AppText>
      )}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs,
  },
});
