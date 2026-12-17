import { z } from 'zod';

import { apiClient } from './client';
import { parsePayload, unwrapEnvelope } from './envelope';
import type { BloodGroup } from '@/types/domain';

/**
 * Blood Request API
 *
 * Endpoints:
 * - GET /api/blood-request - List requests (scope: OPEN|MINE|ACCEPTED)
 * - GET /api/blood-request/:id - Get request detail
 * - POST /api/blood-request/create - Create request
 * - POST /api/blood-request/:id/cancel - Cancel request (owner only)
 * - POST /api/blood-request/:id/accept - Accept request (donor)
 */

/** Donor acceptance schema */
const acceptanceViewSchema = z.object({
  id: z.string(),
  donorId: z.string(),
  donorName: z.string().nullish(),
  status: z.enum(['ACTIVE', 'DONATED', 'WITHDRAWN']),
  acceptedAt: z.string(),
  donatedAt: z.string().nullish(),
});

export type AcceptanceView = z.infer<typeof acceptanceViewSchema>;

/** Timeline view schema for lifecycle tracking */
const timelineViewSchema = z.object({
  // Escalation tracking
  escalationLevel: z.number(),
  lastEscalatedAt: z.string().nullish(),
  alertedDonorCount: z.number(),

  // Invitation aggregates
  invitationsSent: z.number(),
  invitationsAccepted: z.number(),
  invitationsDeclined: z.number(),
  invitationsPending: z.number(),

  // Donation lifecycle timestamps
  donatedAt: z.string().nullish(),
  completionRequestedAt: z.string().nullish(),
  completedAt: z.string().nullish(),
  disputedAt: z.string().nullish(),
  disputeReason: z.string().nullish(),
});

export type TimelineView = z.infer<typeof timelineViewSchema>;

/** Blood request schema (matches backend BloodRequestViewDto) */
const bloodRequestViewSchema = z.object({
  id: z.string(),
  status: z.enum([
    'PENDING',
    'ACCEPTED',
    'PENDING_APPROVAL',
    'FULFILLED',
    'DISPUTED',
    'EXPIRED',
    'CANCELLED',
  ]),
  bloodGroup: z.enum([
    'A_POSITIVE',
    'A_NEGATIVE',
    'B_POSITIVE',
    'B_NEGATIVE',
    'AB_POSITIVE',
    'AB_NEGATIVE',
    'O_POSITIVE',
    'O_NEGATIVE',
  ]),
  requiredQuantity: z.number(),
  urgency: z.enum(['ROUTINE', 'URGENT', 'CRITICAL']),
  message: z.string().nullish(),
  hospitalName: z.string().nullish(),
  /** Patient name and instructions: null unless the caller is the requester or an accepted donor */
  patientName: z.string().nullish(),
  instructions: z.string().nullish(),
  location: z.object({
    latitude: z.number(),
    longitude: z.number(),
    address: z.string().nullish(),
    city: z.string(),
    district: z.string().nullish(),
  }),
  requester: z.object({
    id: z.string(),
    name: z.string(),
    bloodGroup: z.string(),
  }),
  acceptedDonorId: z.string().nullish(),
  requestTime: z.string(),
  /** When the blood is needed. Null on older requests; the request can stay open longer. */
  neededBy: z.string().nullish(),
  expiresAt: z.string(),
  chatAvailable: z.boolean(),
  // Multi-donor acceptance fields
  acceptedCount: z.number(),
  remainingUnits: z.number(),
  acceptances: z.array(acceptanceViewSchema),
  // Lifecycle tracking - optional for backward compatibility
  timeline: timelineViewSchema.optional().default({
    escalationLevel: 0,
    lastEscalatedAt: null,
    alertedDonorCount: 0,
    invitationsSent: 0,
    invitationsAccepted: 0,
    invitationsDeclined: 0,
    invitationsPending: 0,
    donatedAt: null,
    completionRequestedAt: null,
    completedAt: null,
    disputedAt: null,
    disputeReason: null,
  }),
});

export type BloodRequestView = z.infer<typeof bloodRequestViewSchema>;

/** Page response schema */
const pageResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    data: z.array(dataSchema),
    page: z.number(),
    size: z.number(),
    totalElements: z.number(),
    totalPages: z.number(),
    hasNext: z.boolean(),
  });

export type PageResponse<T> = {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
};

/** List request query parameters */
export type BloodRequestListParams = {
  scope?: 'OPEN' | 'MINE' | 'ACCEPTED';
  status?: string;
  bloodGroup?: BloodGroup;
  urgency?: 'ROUTINE' | 'URGENT' | 'CRITICAL';
  page?: number;
  size?: number;
};

/** Create blood request payload */
export type CreateBloodRequestDto = {
  neededBloodGroup: BloodGroup;
  quantity: number;
  geoLocation: {
    city: string;
    latitude?: number;
    longitude?: number;
    address?: string;
    district?: string;
    country?: string;
  };
  message?: string;
  hospitalName?: string;
  patientName?: string;
  instructions?: string;
  urgency: 'ROUTINE' | 'URGENT' | 'CRITICAL';
  /** ISO time the blood is needed; the request stays open at least until then */
  neededBy?: string;
};

/**
 * List blood requests with filters.
 *
 * Scope semantics:
 * - OPEN: Donor feed, exactly PENDING requests only
 * - MINE: Requests created by caller, any status
 * - ACCEPTED: Requests caller accepted as donor, any status
 *
 * @param params - Query parameters
 * @returns Paginated blood requests
 */
export async function listBloodRequests(
  params: BloodRequestListParams = {}
): Promise<PageResponse<BloodRequestView>> {
  const queryParams = new URLSearchParams();

  if (params.scope) queryParams.append('scope', params.scope);
  if (params.status) queryParams.append('status', params.status);
  if (params.bloodGroup) queryParams.append('bloodGroup', params.bloodGroup);
  if (params.urgency) queryParams.append('urgency', params.urgency);
  if (params.page !== undefined) queryParams.append('page', params.page.toString());
  if (params.size !== undefined) queryParams.append('size', params.size.toString());

  const response = await apiClient.get(`/api/blood-request?${queryParams.toString()}`);
  return parsePayload(
    unwrapEnvelope(response.data),
    pageResponseSchema(bloodRequestViewSchema)
  );
}

/**
 * Get blood request detail by ID.
 *
 * Access rules:
 * - Non-participants can only read PENDING requests
 * - Participants (requester/donor) can read any status
 *
 * @param id - Request ID
 * @returns Blood request details
 */
export async function getBloodRequestDetail(id: string): Promise<BloodRequestView> {
  const response = await apiClient.get(`/api/blood-request/${id}`);
  return parsePayload(unwrapEnvelope(response.data), bloodRequestViewSchema);
}

/**
 * Create a new blood request.
 *
 * Max 3 in-flight requests per requester.
 *
 * @param request - Create request payload
 * @returns Created blood request
 */
export async function createBloodRequest(
  request: CreateBloodRequestDto
): Promise<BloodRequestView> {
  const response = await apiClient.post('/api/blood-request/create', request);
  return parsePayload(unwrapEnvelope(response.data), bloodRequestViewSchema);
}

/**
 * Cancel a blood request.
 *
 * Owner only. Sets status to CANCELLED.
 *
 * @param id - Request ID
 * @returns Updated blood request
 */
export async function cancelBloodRequest(id: string): Promise<BloodRequestView> {
  const response = await apiClient.post(`/api/blood-request/${id}/cancel`);
  return parsePayload(unwrapEnvelope(response.data), bloodRequestViewSchema);
}

/**
 * Accept a blood request as a donor.
 *
 * Requires ROLE_DONOR and verified account.
 * Cannot self-accept.
 * Changes status to ACCEPTED.
 *
 * @param id - Request ID
 * @returns Updated blood request
 */
export async function acceptBloodRequest(id: string): Promise<BloodRequestView> {
  const response = await apiClient.post(`/api/blood-request/${id}/accept`);
  return parsePayload(unwrapEnvelope(response.data), bloodRequestViewSchema);
}

/** Withdrawal reason options */
export type WithdrawalReason =
  | 'HEALTH_ISSUE'
  | 'SCHEDULE_CONFLICT'
  | 'EMERGENCY'
  | 'TOO_FAR'
  | 'OTHER';

/**
 * Withdraw acceptance from a blood request.
 *
 * Donor can withdraw their acceptance before donation is completed.
 * Notifies the requester via DONOR_WITHDREW notification.
 *
 * @param id - Request ID
 * @param reason - Optional withdrawal reason
 * @returns Updated blood request
 */
export async function withdrawAcceptance(
  id: string,
  reason?: WithdrawalReason
): Promise<BloodRequestView> {
  const params = new URLSearchParams();
  if (reason) params.append('reason', reason);
  const url = `/api/blood-request/${id}/withdraw${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await apiClient.post(url);
  return parsePayload(unwrapEnvelope(response.data), bloodRequestViewSchema);
}

export const requestsApi = {
  listBloodRequests,
  getBloodRequestDetail,
  createBloodRequest,
  cancelBloodRequest,
  acceptBloodRequest,
  withdrawAcceptance,
};
