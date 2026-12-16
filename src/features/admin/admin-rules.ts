import type { UserProfile } from '@/api/schemas';

const SYSTEM_ADMIN = 'ROLE_SYSTEM_ADMIN';
const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 1440;

/** The same limits as the server. */
export const MAX_RULE_POINTS = 1000;
export const MAX_RULE_MINUTES = 43_200;
export const MAX_CORRECTION_POINTS = 10_000;
export const MAX_REASON_LENGTH = 300;

/** Only decides what the app shows. The server checks every request itself. */
export function isSystemAdmin(profile: Pick<UserProfile, 'roles'> | null): boolean {
  return profile?.roles.includes(SYSTEM_ADMIN) ?? false;
}

/** @returns null unless the text is a whole number from min to max */
export function parseWholeNumber(text: string, min: number, max: number): number | null {
  const trimmed = text.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return value >= min && value <= max ? value : null;
}

export function formatMinutes(minutes: number): string {
  const [size, unit] =
    minutes % MINUTES_PER_DAY === 0
      ? [MINUTES_PER_DAY, 'day']
      : minutes % MINUTES_PER_HOUR === 0
        ? [MINUTES_PER_HOUR, 'hour']
        : [1, 'minute'];
  const count = minutes / size;
  return `${count} ${unit}${count === 1 ? '' : 's'}`;
}

export function formatPoints(points: number): string {
  return points > 0 ? `+${points}` : String(points);
}

/** BLOOD_REPORT becomes "Blood report". */
export function formatDocumentType(docType: string): string {
  const words = docType.toLowerCase().replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function formatDate(epochMs: number): string {
  return new Date(epochMs).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Names one correction. It only has to be unique, not secret, so Math.random is enough. */
export function newCorrectionId(): string {
  return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
}
