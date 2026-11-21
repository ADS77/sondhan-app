import type { BloodGroup } from '@/types/domain';

const LABELS: Record<BloodGroup, string> = {
  A_POSITIVE: 'A+',
  A_NEGATIVE: 'A−',
  B_POSITIVE: 'B+',
  B_NEGATIVE: 'B−',
  AB_POSITIVE: 'AB+',
  AB_NEGATIVE: 'AB−',
  O_POSITIVE: 'O+',
  O_NEGATIVE: 'O−',
};

/** Converts the backend enum name into its short display label. */
export function formatBloodGroup(group: string | null | undefined): string | null {
  if (!group) {
    return null;
  }
  return LABELS[group as BloodGroup] ?? group;
}
