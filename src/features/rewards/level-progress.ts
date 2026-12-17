import type { RewardLevel } from '@/api/rewards-api';

/** How much of the way to the next level is done, from 0 to 1. */
export function getLevelProgress(points: number, level: RewardLevel): number {
  if (level.nextPoints == null) return 1;
  const share = (points - level.fromPoints) / (level.nextPoints - level.fromPoints);
  return Math.min(1, Math.max(0, share));
}

export function getNextLevelText(points: number, level: RewardLevel): string {
  if (level.nextPoints == null) return 'You reached the highest level. Thank you!';
  const missing = (level.nextPoints - points).toLocaleString('en-US');
  return `${missing} more points to ${level.nextTitle ?? 'the next level'}`;
}
