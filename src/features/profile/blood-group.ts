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

type KnownBloodGroup = Exclude<BloodGroup, 'UNKNOWN'>;

/** The groups a patient of each group can receive, as the server decides. */
const PATIENT_RECEIVES: Record<KnownBloodGroup, readonly KnownBloodGroup[]> = {
  O_NEGATIVE: ['O_NEGATIVE'],
  O_POSITIVE: ['O_NEGATIVE', 'O_POSITIVE'],
  A_NEGATIVE: ['O_NEGATIVE', 'A_NEGATIVE'],
  A_POSITIVE: ['O_NEGATIVE', 'O_POSITIVE', 'A_NEGATIVE', 'A_POSITIVE'],
  B_NEGATIVE: ['O_NEGATIVE', 'B_NEGATIVE'],
  B_POSITIVE: ['O_NEGATIVE', 'O_POSITIVE', 'B_NEGATIVE', 'B_POSITIVE'],
  AB_NEGATIVE: ['O_NEGATIVE', 'A_NEGATIVE', 'B_NEGATIVE', 'AB_NEGATIVE'],
  AB_POSITIVE: ['O_NEGATIVE', 'O_POSITIVE', 'A_NEGATIVE', 'A_POSITIVE', 'B_NEGATIVE', 'B_POSITIVE', 'AB_NEGATIVE', 'AB_POSITIVE'],
};

function isKnown(group: string | null | undefined): group is KnownBloodGroup {
  return !!group && group in PATIENT_RECEIVES;
}

/**
 * Why this donor cannot give blood to a patient of the needed group, or null
 * when they can. An unknown needed group is left to the server.
 */
export function getDonationBlockReason(
  donorGroup: string | null | undefined,
  neededGroup: string | null | undefined,
): string | null {
  if (!isKnown(neededGroup)) {
    return null;
  }
  if (!isKnown(donorGroup)) {
    return 'Add your blood group to your profile before accepting requests.';
  }
  if (PATIENT_RECEIVES[neededGroup].includes(donorGroup)) {
    return null;
  }
  return `Your blood group (${LABELS[donorGroup]}) can't be given to a patient who needs ${LABELS[neededGroup]}.`;
}
