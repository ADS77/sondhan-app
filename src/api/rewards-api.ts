import { z } from 'zod';

import { apiClient } from './client';
import { parsePayload, unwrapEnvelope } from './envelope';

/**
 * Rewards API
 *
 * Server endpoints (/api/rewards/me), always about the caller:
 * - GET / - Total points
 * - GET /history - What the points were for, newest first
 */

const rewardSummarySchema = z.object({ points: z.number() });

export type RewardSummary = z.infer<typeof rewardSummarySchema>;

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

/** @param page - Starts at 0 */
export async function getRewardHistory(page: number): Promise<RewardHistoryPage> {
  const response = await apiClient.get('/api/rewards/me/history', { params: { page } });
  return parsePayload(unwrapEnvelope(response.data), rewardHistorySchema);
}
