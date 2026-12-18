import type { BloodRequestView } from '@/api/requests-api';

const DEFAULT_HOUR = 10;

type NeededTime = Pick<BloodRequestView, 'neededBy'>;

/**
 * The time the schedule form starts with: when the blood is needed. If that has passed, the next
 * full hour. Older requests don't know when it is needed, so they start with tomorrow morning.
 */
export function getDefaultDonationTime({ neededBy }: NeededTime, now: Date = new Date()): Date {
  if (!neededBy) {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, DEFAULT_HOUR);
  }
  const neededTime = new Date(neededBy);
  return neededTime > now
    ? neededTime
    : new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + 1);
}

/** The server only accepts times in the future. */
export function getDonationTimeError(donationTime: Date, now: Date = new Date()): string | null {
  return donationTime > now ? null : 'This time has already passed. Please choose a later one.';
}

export function isAfterNeededTime(donationTime: Date, { neededBy }: NeededTime): boolean {
  return Boolean(neededBy) && donationTime > new Date(neededBy as string);
}
