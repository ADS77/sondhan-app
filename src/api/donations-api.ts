import { z } from 'zod';

import { apiClient } from './client';
import { parsePayload, unwrapEnvelope } from './envelope';

/**
 * Donations API - For donation completion workflow
 *
 * Server endpoints (/api/donations):
 * - POST /:requestId/complete - Donor marks donation as complete
 * - POST /:requestId/approve - Requester approves donation
 * - POST /:requestId/dispute - Requester disputes donation
 * - POST /:donationId/rating - Donor rates the requester
 * - GET /stats/:donorId - Get donor stats
 * - GET /my - Get donor's donation history
 */

/**
 * Donation schema (matches DonationDto). It carries no status: the blood
 * request holds that, and history lists approved donations only.
 */
const donationSchema = z.object({
  id: z.string(),
  requestId: z.string(),
  donorId: z.string(),
  requesterId: z.string(),
  bloodGroup: z.string(),
  donatedAtEpochMs: z.number(),
  rating: z.number().nullish(),
  review: z.string().nullish(),
  /** Only set in the history: the donor can still rate the requester. */
  canRate: z.boolean().default(false),
});

export type Donation = z.infer<typeof donationSchema>;

/** Donor stats schema (matches DonorStatsDto) */
const donorStatsSchema = z.object({
  donorId: z.string(),
  totalDonations: z.number().default(0),
  verifiedDonations: z.number().default(0),
  pendingDonations: z.number().default(0),
  averageRating: z.number().nullish(),
  ratingCount: z.number().default(0),
  lastDonationDate: z.string().nullish(),
  estimatedPatientsHelped: z.number().default(0),
  badges: z.array(z.string()).default([]),
});

export type DonorStats = z.infer<typeof donorStatsSchema>;

/** Mark complete request (matches DonationCompleteRequest) */
export type MarkCompleteRequest = {
  donatedAt?: string; // ISO date string
  notes?: string; // max 500 characters
};

/** Approval request (matches DonationApprovalRequest) */
export type ApprovalRequest = {
  rating?: number; // 1-5
  review?: string; // max 500 characters
};

/** Rating of the other person (matches DonationRatingRequest) */
export type RatingRequest = {
  rating: number; // 1-5
  review?: string; // max 500 characters
};

/** Dispute request (matches DonationDisputeRequest) */
export type DisputeRequest = {
  reason: string; // max 500 characters
};

/**
 * Mark a donation as complete (donor only).
 *
 * @param requestId - Blood request ID
 * @param body - Optional completion details
 * @returns Updated donation
 */
export async function markComplete(
  requestId: string,
  body?: MarkCompleteRequest
): Promise<Donation> {
  const response = await apiClient.post(`/api/donations/${requestId}/complete`, body ?? {});
  return parsePayload(unwrapEnvelope(response.data), donationSchema);
}

/**
 * Approve a donation (requester only).
 *
 * @param requestId - Blood request ID
 * @param body - Optional approval details (rating, review)
 * @returns Updated donation
 */
export async function approveDonation(
  requestId: string,
  body?: ApprovalRequest
): Promise<Donation> {
  const response = await apiClient.post(`/api/donations/${requestId}/approve`, body ?? {});
  return parsePayload(unwrapEnvelope(response.data), donationSchema);
}

/**
 * Dispute a donation (requester only).
 *
 * @param requestId - Blood request ID
 * @param body - Dispute details
 * @returns Updated donation
 */
export async function disputeDonation(
  requestId: string,
  body: DisputeRequest
): Promise<Donation> {
  const response = await apiClient.post(`/api/donations/${requestId}/dispute`, body);
  return parsePayload(unwrapEnvelope(response.data), donationSchema);
}

/**
 * Rate the requester of a donation (donor only).
 *
 * @param donationId - Donation ID from the history, not the blood request ID
 * @param body - Stars and an optional review
 */
export async function rateDonation(donationId: string, body: RatingRequest): Promise<void> {
  await apiClient.post(`/api/donations/${donationId}/rating`, body);
}

/**
 * Get donation statistics for a donor.
 *
 * @param donorId - Donor ID
 * @returns Donor stats
 */
export async function getDonorStats(donorId: string): Promise<DonorStats> {
  const response = await apiClient.get(`/api/donations/stats/${donorId}`);
  return parsePayload(unwrapEnvelope(response.data), donorStatsSchema);
}

/**
 * Get current user's donation history.
 *
 * @param before - Cursor for keyset pagination (epoch-millis)
 * @param size - Number of items to fetch
 * @returns List of donations
 */
export async function getMyDonationHistory(
  before?: number,
  size?: number
): Promise<Donation[]> {
  const params = new URLSearchParams();
  if (before !== undefined) params.append('before', before.toString());
  if (size !== undefined) params.append('size', size.toString());

  const url = `/api/donations/my${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await apiClient.get(url);
  return parsePayload(unwrapEnvelope(response.data), z.array(donationSchema));
}

export const donationsApi = {
  markComplete,
  approveDonation,
  disputeDonation,
  rateDonation,
  getDonorStats,
  getMyDonationHistory,
};
