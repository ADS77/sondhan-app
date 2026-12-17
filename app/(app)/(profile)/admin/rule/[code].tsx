import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import type { RewardRule } from '@/features/admin/admin-api';
import { AppInput, AppText, EmptyState, LoadingState, PrimaryButton, ToggleRow } from '@/components/ui';
import { AdminForm } from '@/features/admin/admin-form';
import { MAX_RULE_MINUTES, MAX_RULE_POINTS, parseWholeNumber } from '@/features/admin/admin-rules';
import { useRewardRules, useUpdateRewardRule } from '@/features/admin/use-admin';
import { getRewardTitle } from '@/features/rewards/reward-texts';

export default function RuleScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { data: rules, isLoading } = useRewardRules();
  const rule = rules?.find((item) => item.code === code);
  // Kept here, so that the error is still shown when a newer version replaces the form
  const update = useUpdateRewardRule();

  if (!rule) {
    return (
      <AdminForm title="Reward rule">
        {isLoading ? <LoadingState /> : <EmptyState title="Could not load this rule" />}
      </AdminForm>
    );
  }
  // A newer version starts the form again, so nobody saves over a change they have not seen
  return <RuleForm key={rule.version} rule={rule} update={update} />;
}

type RuleFormProps = {
  rule: RewardRule;
  update: ReturnType<typeof useUpdateRewardRule>;
};

function RuleForm({ rule, update }: RuleFormProps) {
  const router = useRouter();
  const isTimed = rule.limitMinutes != null;
  const [pointsText, setPointsText] = useState(String(rule.points));
  const [minutesText, setMinutesText] = useState(String(rule.limitMinutes ?? ''));
  const [enabled, setEnabled] = useState(rule.enabled);

  const points = parseWholeNumber(pointsText, 0, MAX_RULE_POINTS);
  const limitMinutes = isTimed ? parseWholeNumber(minutesText, 1, MAX_RULE_MINUTES) : null;
  const isValid = points !== null && (!isTimed || limitMinutes !== null);

  const save = () => {
    if (points === null) return;
    update.mutate({ ...rule, points, limitMinutes, enabled }, { onSuccess: () => router.back() });
  };

  return (
    <AdminForm title="Reward rule" error={update.error}>
      <AppText variant="h2">{getRewardTitle(rule.code)}</AppText>
      <AppInput
        label="Points"
        value={pointsText}
        onChangeText={setPointsText}
        keyboardType="number-pad"
        error={points === null ? `Enter a number from 0 to ${MAX_RULE_POINTS}` : undefined}
      />
      {isTimed && (
        <AppInput
          label="Within how many minutes"
          value={minutesText}
          onChangeText={setMinutesText}
          keyboardType="number-pad"
          error={limitMinutes === null ? `Enter a number from 1 to ${MAX_RULE_MINUTES}` : undefined}
        />
      )}
      <ToggleRow label="Gives points" value={enabled} onChange={setEnabled} />
      <AppText variant="bodySmall" color="textSecondary">
        This counts from now on. Points people already have stay as they are.
      </AppText>
      <PrimaryButton label="Save" onPress={save} loading={update.isPending} disabled={!isValid} fullWidth />
    </AdminForm>
  );
}
