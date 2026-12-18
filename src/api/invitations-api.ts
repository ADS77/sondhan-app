import { z } from 'zod';

import { apiClient } from './client';
import { parsePayload, unwrapEnvelope } from './envelope';
import type { BloodGroup } from '@/types/domain';

/**
 * Invitations API - For donor invitation flow
 *
 * Server endpoints (/api/v1):
 * - GET /invitations/incoming - Donor's pending invitations
 * - GET /invitations/:id - Invitation detail
 * - POST /invitations/:id/accept - Accept invitation
 * - POST /invitations/:id/decline - Decline invitation
 * - POST /invitations/:id/question - Ask question before accepting
 * - POST /questions/:id/reply - Requester answers question
 * - GET /requests/nearby - Open public requests near donor
 * - POST /requests/:requestId/invitations - Send invitations to donors
 * - DELETE /requests/:requestId/invitations/:donorId - Withdraw invitation
 * - POST /requests/:requestId/schedule - Schedule donation time
 * - POST /requests/:requestId/renotify - Resend notifications
 */

/** Invitation status */
export type InvitationStatus = 'PENDING' | 'SENT' | 'SEEN' | 'QUESTION' | 'ACCEPTED' | 'DECLINED' | 'WITHDRAWN' | 'EXPIRED';

/** Decline reason */
export type DeclineReason = 'NOT_AVAILABLE' | 'RECENTLY_DONATED' | 'TOO_FAR' | 'OTHER';

/** Donor question schema */
const donorQuestionSchema = z.object({
  id: z.string(),
  invitationId: z.string(),
  question: z.string(),
  answer: z.string().nullish(),
  askedAt: z.string(),
  answeredAt: z.string().nullish(),
});

export type DonorQuestion = z.infer<typeof donorQuestionSchema>;

/** Invitation schema */
const invitationSchema = z.object({
  id: z.string(),
  requestId: z.string(),
  donorId: z.string(),
  donorName: z.string().nullish(),
  status: z.string(),
  bloodGroup: z.string().nullish(),
  requiredQuantity: z.number().nullish(),
  urgency: z.string().nullish(),
  message: z.string().nullish(),
  requesterId: z.string().nullish(),
  requesterName: z.string().nullish(),
  hospitalName: z.string().nullish(),
  city: z.string().nullish(),
  district: z.string().nullish(),
  approxDistanceKm: z.number().nullish(),
  expiresAt: z.string().nullish(),
  /** When the blood is needed. Null on older requests. */
  neededBy: z.string().nullish(),
  createdAt: z.string().nullish(),
  invitedAt: z.string().nullish(),
  /** What the donor last asked, with the requester's answer once there is one */
  latestQuestion: donorQuestionSchema.nullish(),
});

export type Invitation = z.infer<typeof invitationSchema>;

/** Nearby request schema */
const nearbyRequestSchema = z.object({
  id: z.string(),
  bloodGroup: z.string() as z.ZodType<BloodGroup>,
  urgency: z.string(),
  status: z.string(),
  message: z.string().nullish(),
  requiredQuantity: z.number().optional(),
  requesterName: z.string().nullish(),
  city: z.string().nullish(),
  district: z.string().nullish(),
  createdAt: z.string().nullish(),
  expiresAt: z.string().nullish(),
});

export type NearbyRequest = z.infer<typeof nearbyRequestSchema>;

/** Schedule schema - matches backend ScheduleDto */
const scheduleSchema = z.object({
  id: z.string().nullish(),
  donorId: z.string().nullish(),
  scheduledTime: z.string(), // ISO Instant
  locationName: z.string().nullish(),
  locationAddress: z.string().nullish(),
  locationLatitude: z.number().nullish(),
  locationLongitude: z.number().nullish(),
  notes: z.string().nullish(),
  isConfirmed: z.boolean().nullish(),
});

export type Schedule = z.infer<typeof scheduleSchema>;

/**
 * Get incoming invitations for the current donor.
 *
 * @returns List of invitations
 */
export async function getIncomingInvitations(): Promise<Invitation[]> {
  const response = await apiClient.get('/api/v1/invitations/incoming');
  return parsePayload(unwrapEnvelope(response.data), z.array(invitationSchema));
}

/**
 * Get invitation detail.
 *
 * @param invitationId - Invitation ID
 * @returns Invitation detail
 */
export async function getInvitationDetail(invitationId: string): Promise<Invitation> {
  const response = await apiClient.get(`/api/v1/invitations/${invitationId}`);
  return parsePayload(unwrapEnvelope(response.data), invitationSchema);
}

/**
 * Accept an invitation.
 *
 * @param invitationId - Invitation ID
 */
export async function acceptInvitation(invitationId: string): Promise<void> {
  await apiClient.post(`/api/v1/invitations/${invitationId}/accept`);
}

/**
 * Decline an invitation.
 *
 * @param invitationId - Invitation ID
 * @param reason - Decline reason
 * @param shareReason - Whether to share reason with requester
 */
export async function declineInvitation(
  invitationId: string,
  reason?: DeclineReason,
  shareReason: boolean = false
): Promise<void> {
  await apiClient.post(`/api/v1/invitations/${invitationId}/decline`, {
    reason,
    shareReason,
  });
}

/**
 * Ask a question before accepting an invitation.
 *
 * @param invitationId - Invitation ID
 * @param question - Question text
 * @returns Created question
 */
export async function askQuestion(invitationId: string, question: string): Promise<DonorQuestion> {
  const response = await apiClient.post(`/api/v1/invitations/${invitationId}/question`, {
    question,
  });
  return parsePayload(unwrapEnvelope(response.data), donorQuestionSchema);
}

/**
 * Answer a donor's question.
 *
 * @param questionId - Question ID
 * @param answer - Answer text
 * @returns Updated question
 */
export async function answerQuestion(questionId: string, answer: string): Promise<DonorQuestion> {
  const response = await apiClient.post(`/api/v1/questions/${questionId}/reply`, {
    answer,
  });
  return parsePayload(unwrapEnvelope(response.data), donorQuestionSchema);
}

/**
 * Get nearby open requests that match donor's blood group.
 *
 * @param latitude - Optional latitude (uses user's stored location if not provided)
 * @param longitude - Optional longitude
 * @param radiusKm - Search radius in km (default 10)
 * @returns List of nearby requests
 */
export async function getNearbyRequests(
  latitude?: number,
  longitude?: number,
  radiusKm: number = 10
): Promise<NearbyRequest[]> {
  const params = new URLSearchParams();
  if (latitude !== undefined) params.append('latitude', latitude.toString());
  if (longitude !== undefined) params.append('longitude', longitude.toString());
  params.append('radiusKm', radiusKm.toString());

  const response = await apiClient.get(`/api/v1/requests/nearby?${params.toString()}`);
  return parsePayload(unwrapEnvelope(response.data), z.array(nearbyRequestSchema));
}

/**
 * Get invitations sent for a specific request (for requester to view responses).
 *
 * @param requestId - Request ID
 * @returns List of invitations
 */
export async function getRequestInvitations(requestId: string): Promise<Invitation[]> {
  const response = await apiClient.get(`/api/v1/requests/${requestId}/invitations`);
  return parsePayload(unwrapEnvelope(response.data), z.array(invitationSchema));
}

/**
 * Send invitations to specific donors.
 *
 * @param requestId - Request ID
 * @param donorIds - Array of donor IDs to invite
 * @returns List of created invitations
 */
export async function sendInvitations(
  requestId: string,
  donorIds: string[]
): Promise<Invitation[]> {
  const response = await apiClient.post(`/api/v1/requests/${requestId}/invitations`, {
    donorIds,
  });
  return parsePayload(unwrapEnvelope(response.data), z.array(invitationSchema));
}

/**
 * Withdraw an invitation.
 *
 * @param requestId - Request ID
 * @param donorId - Donor ID
 */
export async function withdrawInvitation(requestId: string, donorId: string): Promise<void> {
  await apiClient.delete(`/api/v1/requests/${requestId}/invitations/${donorId}`);
}

/**
 * Schedule a donation time.
 *
 * Either the donor or requester can call this:
 * - Donors schedule their own availability (most common)
 * - Requesters can schedule on behalf of a donor by specifying donorId
 *
 * @param requestId - Request ID
 * @param scheduledTime - ISO date string for scheduled time
 * @param donorId - Optional donor ID (only needed when requester is scheduling)
 * @returns Schedule info
 */
export async function scheduleRequest(
  requestId: string,
  scheduledTime: string,
  donorId?: string
): Promise<Schedule> {
  const response = await apiClient.post(`/api/v1/requests/${requestId}/schedule`, {
    scheduledTime,
    ...(donorId && { donorId }),
  });
  return parsePayload(unwrapEnvelope(response.data), scheduleSchema);
}

/**
 * Resend notifications to non-responding donors.
 *
 * @param requestId - Request ID
 */
export async function renotifyDonors(requestId: string): Promise<void> {
  await apiClient.post(`/api/v1/requests/${requestId}/renotify`);
}

export const invitationsApi = {
  getIncomingInvitations,
  getInvitationDetail,
  acceptInvitation,
  declineInvitation,
  askQuestion,
  answerQuestion,
  getNearbyRequests,
  getRequestInvitations,
  sendInvitations,
  withdrawInvitation,
  scheduleRequest,
  renotifyDonors,
};
