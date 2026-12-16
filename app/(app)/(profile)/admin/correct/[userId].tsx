import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { AppInput, PrimaryButton, SegmentedControl } from '@/components/ui';
import { AdminForm, ReasonInput } from '@/features/admin/admin-form';
import { MAX_CORRECTION_POINTS, newCorrectionId, parseWholeNumber } from '@/features/admin/admin-rules';
import { useCorrectPoints } from '@/features/admin/use-admin';

type Direction = 'add' | 'take';

const DIRECTIONS: { value: Direction; label: string }[] = [
  { value: 'add', label: 'Add' },
  { value: 'take', label: 'Take away' },
];

type Draft = { id: string; direction: Direction; pointsText: string; reason: string };

/** Adds points to someone, or takes some away. */
export default function CorrectPointsScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const router = useRouter();
  const correction = useCorrectPoints();
  const [draft, setDraft] = useState<Draft>(() => ({
    id: newCorrectionId(),
    direction: 'add',
    pointsText: '',
    reason: '',
  }));

  // Sending the same draft twice counts once; after an edit it is another correction
  const edit = (changes: Partial<Draft>) => setDraft({ ...draft, ...changes, id: newCorrectionId() });

  const points = parseWholeNumber(draft.pointsText, 1, MAX_CORRECTION_POINTS);
  const reason = draft.reason.trim();

  const save = () => {
    if (points === null) return;
    correction.mutate(
      { userId, correctionId: draft.id, points: draft.direction === 'add' ? points : -points, reason },
      { onSuccess: () => router.back() }
    );
  };

  return (
    <AdminForm title="Correct points" error={correction.error}>
      <SegmentedControl
        options={DIRECTIONS}
        value={draft.direction}
        onChange={(direction) => edit({ direction })}
      />
      <AppInput
        label="Points"
        value={draft.pointsText}
        onChangeText={(pointsText) => edit({ pointsText })}
        keyboardType="number-pad"
        error={
          draft.pointsText && points === null ? `Enter a number from 1 to ${MAX_CORRECTION_POINTS}` : undefined
        }
      />
      <ReasonInput value={draft.reason} onChange={(text) => edit({ reason: text })} />
      <PrimaryButton
        label="Save"
        onPress={save}
        loading={correction.isPending}
        disabled={points === null || !reason}
        fullWidth
      />
    </AdminForm>
  );
}
