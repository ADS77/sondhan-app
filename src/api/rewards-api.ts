import { z } from 'zod';

import { apiClient } from './client';
import { parsePayload, unwrapEnvelope } from './envelope';

/**
 * Rewards API
 *
 * Server endpoints (/api/rewards/me), always about the caller:
 * - GET / - Total points and the level they add up to
 * - GET /badges - Every badge, with how far the caller got
 * - GET /history - What the points were for, newest first
 */

const rewardLevelSchema = z.object({
  number: z.number(),
  title: z.string(),
  /** Where this level starts. */
  fromPoints: z.number(),
  /** Missing, like `nextPoints`, at the highest level. */
  nextTitle: z.string().nullish(),
  nextPoints: z.number().nullish(),
});

export type RewardLevel = z.infer<typeof rewardLevelSchema>;

const rewardSummarySchema = z.object({ points: z.number(), level: rewardLevelSchema });

export type RewardSummary = z.infer<typeof rewardSummarySchema>;

const badgeSchema = z.object({
  code: z.string(),
  title: z.string(),
  description: z.string(),
  /** Missing while the person does not have the badge. */
  earnedAtEpochMs: z.number().nullish(),
  progress: z.number(),
  target: z.number(),
});

export type Badge = z.infer<typeof badgeSchema>;

const rewardEntrySchema = z.object({
  id: z.string(),
  /** What the points are for; new codes may appear before the app knows them. */
  code: z.string(),
  points: z.number(),
  createdAtEpochMs: z.number(),
  /** Why an admin changed the points. */
  note: z.string().nullish(),
});

export type RewardEntry = z.infer<typeof rewardEntrySchema>;

const rewardHistorySchema = z.object({
  data: z.array(rewardEntrySchema),
  page: z.number(),
  hasNext: z.boolean(),
});

export type RewardHistoryPage = z.infer<typeof rewardHistorySchema>;

export async function getRewardSummary(): Promise<RewardSummary> {
  const response = await apiClient.get('/api/rewards/me');
  return parsePayload(unwrapEnvelope(response.data), rewardSummarySchema);
}

export async function getBadges(): Promise<Badge[]> {
  const response = await apiClient.get('/api/rewards/me/badges');
  return parsePayload(unwrapEnvelope(response.data), z.array(badgeSchema));
}

/** @param page - Starts at 0 */
export async function getRewardHistory(page: number): Promise<RewardHistoryPage> {
  const response = await apiClient.get('/api/rewards/me/history', { params: { page } });
  return parsePayload(unwrapEnvelope(response.data), rewardHistorySchema);
}
