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
  UNKNOWN: '?',
};

/** Blood group options for picker/selection UI */
export const BLOOD_GROUP_OPTIONS: { value: BloodGroup; label: string }[] = [
  { value: 'A_POSITIVE', label: 'A+' },
  { value: 'A_NEGATIVE', label: 'A−' },
  { value: 'B_POSITIVE', label: 'B+' },
  { value: 'B_NEGATIVE', label: 'B−' },
  { value: 'AB_POSITIVE', label: 'AB+' },
  { value: 'AB_NEGATIVE', label: 'AB−' },
  { value: 'O_POSITIVE', label: 'O+' },
  { value: 'O_NEGATIVE', label: 'O−' },
];

/** Converts the backend enum name into its short display label. */
export function formatBloodGroup(group: string | null | undefined): string | null {
  if (!group) {
    return null;
  }
  return LABELS[group as BloodGroup] ?? group;
}

/** Parse display label back to enum value */
export function parseBloodGroup(label: string): BloodGroup | null {
  const entry = Object.entries(LABELS).find(([_, v]) => v === label);
  return entry ? (entry[0] as BloodGroup) : null;
}
