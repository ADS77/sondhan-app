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
 * - GET /stats/:donorId - Get donor stats
 * - GET /my - Get donor's donation history
 */

/** Donation status */
export type DonationStatus = 'PENDING_APPROVAL' | 'FULFILLED' | 'DISPUTED' | 'REJECTED';

/** Dispute reason */
export type DisputeReason = 'NO_SHOW' | 'HOSPITAL_DID_NOT_ACCEPT' | 'FEWER_UNITS' | 'OTHER';

/** Donation schema (matches DonationDto) */
const donationSchema = z.object({
  id: z.string(),
  requestId: z.string(),
  donorId: z.string(),
  status: z.string() as z.ZodType<DonationStatus>,
  bloodGroup: z.string(),
  units: z.number().optional(),
  hospitalName: z.string().nullish(),
  donatedAt: z.string().nullish(),
  note: z.string().nullish(),
  rating: z.number().nullish(),
  createdAt: z.string(),
  updatedAt: z.string().nullish(),
  completedAt: z.string().nullish(),
  requesterName: z.string().nullish(),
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

/** Mark complete request */
export type MarkCompleteRequest = {
  donatedAt?: string; // ISO date string
  hospitalName?: string;
  note?: string;
  evidenceUploadId?: string;
};

/** Approval request */
export type ApprovalRequest = {
  rating?: number; // 1-5
  thankYouMessage?: string;
};

/** Dispute request */
export type DisputeRequest = {
  reason: DisputeReason;
  details?: string;
  evidenceUploadId?: string;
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
 * @param body - Optional approval details (rating, thank you message)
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
  getDonorStats,
  getMyDonationHistory,
};
