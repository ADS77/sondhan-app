import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { AppCard, AppText, PrimaryButton } from '@/components/ui';
import { AdminForm, ReasonInput } from '@/features/admin/admin-form';
import { formatPoints } from '@/features/admin/admin-rules';
import { useReverseEntry } from '@/features/admin/use-admin';
import { getRewardTitle } from '@/features/rewards/reward-texts';

/** Undoes one entry. It stays in the history, followed by the opposite entry. */
export default function ReverseEntryScreen() {
  const { entryId, code, points } = useLocalSearchParams<{ entryId: string; code: string; points: string }>();
  const router = useRouter();
  const reversal = useReverseEntry();
  const [reason, setReason] = useState('');

  const save = () =>
    reversal.mutate({ entryId, reason: reason.trim() }, { onSuccess: () => router.back() });

  return (
    <AdminForm title="Reverse points" error={reversal.error}>
      <AppCard>
        <AppText variant="h3">{getRewardTitle(code)}</AppText>
        <AppText>Changes the total by {formatPoints(-Number(points))}</AppText>
      </AppCard>
      <ReasonInput value={reason} onChange={setReason} />
      <PrimaryButton
        label="Reverse"
        onPress={save}
        loading={reversal.isPending}
        disabled={!reason.trim()}
        fullWidth
      />
    </AdminForm>
  );
}
