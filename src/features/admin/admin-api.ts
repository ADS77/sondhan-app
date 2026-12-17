import { z } from 'zod';

import { apiClient } from '@/api/client';
import { parsePayload, unwrapEnvelope } from '@/api/envelope';

/**
 * Admin API; the server refuses everyone but system admins.
 *
 * - GET /api/admin/documents/pending - Uploaded files nobody has checked, oldest first
 * - POST /api/admin/documents/:id/decision - Accept or reject a file
 * - GET /api/admin/rewards/rules, PUT /api/admin/rewards/rules/:code - Points per rule
 * - POST /api/admin/rewards/people/search - Find someone by email or phone
 * - GET /api/admin/rewards/people/:id and /history - Someone's points
 * - POST /api/admin/rewards/people/:id/corrections - Add or take away points
 * - POST /api/admin/rewards/entries/:id/reversal - Undo one entry
 * - GET /api/admin/disputes, POST /api/admin/disputes/:requestId/decision - Disputed donations
 * - GET /api/admin/reports, POST /api/admin/reports/:source/:id/decision - Reports about people
 * - GET /api/admin/accounts/suspended - People who can't sign in at the moment
 * - GET /api/admin/accounts/:id, POST /suspend and /lift - Suspend an account or lift that again
 * - GET /api/admin/donations/repeated-pairs - Same donor and requester within a year
 */

/** The most files the server sends at once. */
export const PENDING_DOCUMENTS_LIMIT = 50;

const pendingDocumentSchema = z.object({
  id: z.string(),
  docType: z.string(),
  ownerName: z.string(),
  ownerBloodGroup: z.string().nullish(),
  originalFilename: z.string().nullish(),
  uploadedAtEpochMs: z.number(),
});

export type PendingDocument = z.infer<typeof pendingDocumentSchema>;

const rewardRuleSchema = z.object({
  code: z.string(),
  points: z.number(),
  /** Only for rules about speed. */
  limitMinutes: z.number().nullish(),
  enabled: z.boolean(),
  version: z.number(),
});

export type RewardRule = z.infer<typeof rewardRuleSchema>;

const rewardPersonSchema = z.object({
  userId: z.string(),
  name: z.string(),
  bloodGroup: z.string().nullish(),
  documentVerified: z.boolean(),
  points: z.number(),
});

export type RewardPerson = z.infer<typeof rewardPersonSchema>;

const ledgerEntrySchema = z.object({
  id: z.string(),
  code: z.string(),
  points: z.number(),
  createdAtEpochMs: z.number(),
  note: z.string().nullish(),
  reversed: z.boolean(),
  reversible: z.boolean(),
});

export type LedgerEntry = z.infer<typeof ledgerEntrySchema>;

const ledgerPageSchema = z.object({
  data: z.array(ledgerEntrySchema),
  page: z.number(),
  hasNext: z.boolean(),
});

export type LedgerPage = z.infer<typeof ledgerPageSchema>;

const repeatedPairSchema = z.object({
  donorId: z.string(),
  donorName: z.string(),
  requesterId: z.string(),
  requesterName: z.string(),
  donations: z.number(),
  lastDonatedAtEpochMs: z.number(),
});

export type RepeatedPair = z.infer<typeof repeatedPairSchema>;

const disputeSchema = z.object({
  requestId: z.string(),
  donorId: z.string(),
  donorName: z.string(),
  requesterId: z.string(),
  requesterName: z.string(),
  bloodGroup: z.string(),
  donatedAtEpochMs: z.number().nullish(),
  /** What the donor wrote when they reported the donation. */
  donorNotes: z.string().nullish(),
  /** What the requester says is wrong. */
  reason: z.string().nullish(),
  disputedAtEpochMs: z.number().nullish(),
  /** A rejection ends the request instead of opening it for other donors. */
  closesWhenRejected: z.boolean(),
});

export type Dispute = z.infer<typeof disputeSchema>;

const reportSchema = z.object({
  /** Which table the report is in; needed to decide about it. */
  source: z.enum(['CHAT', 'GENERAL']),
  id: z.string(),
  reportedUserId: z.string().nullish(),
  reportedName: z.string().nullish(),
  reporterName: z.string(),
  reason: z.string(),
  description: z.string().nullish(),
  createdAtEpochMs: z.number(),
  /** Other reports about the same person, decided ones included. */
  otherReports: z.number(),
});

export type UserReport = z.infer<typeof reportSchema>;

const suspendedPersonSchema = z.object({
  userId: z.string(),
  name: z.string(),
  reason: z.string(),
  suspendedAtEpochMs: z.number(),
});

export type SuspendedPerson = z.infer<typeof suspendedPersonSchema>;

const suspensionSchema = z.object({
  id: z.string(),
  reason: z.string(),
  suspendedBy: z.string(),
  suspendedAtEpochMs: z.number(),
  /** Empty while the suspension is in force. */
  liftReason: z.string().nullish(),
  liftedBy: z.string().nullish(),
  liftedAtEpochMs: z.number().nullish(),
});

export type Suspension = z.infer<typeof suspensionSchema>;

const accountStatusSchema = z.object({
  userId: z.string(),
  name: z.string(),
  suspended: z.boolean(),
  /** Every suspension so far, newest first. */
  history: z.array(suspensionSchema),
});

export type AccountStatus = z.infer<typeof accountStatusSchema>;

export type SuspensionChange = {
  userId: string;
  /** Whether to suspend the account or to lift its suspension. */
  suspend: boolean;
  /** The person reads why they are suspended. Why that is lifted is for admins only. */
  reason: string;
};

export type DisputeDecision = {
  requestId: string;
  /** Whether the donation counts. */
  approved: boolean;
  /** Both people read it. */
  reason: string;
};

export type ReportDecision = {
  report: Pick<UserReport, 'source' | 'id'>;
  /** Whether the reported person did something wrong. */
  justified: boolean;
  /** For other admins only. */
  note?: string;
};

export type DocumentDecision = {
  documentId: string;
  approved: boolean;
  /** Needed for a rejection; the owner reads it. */
  reason?: string;
};

export type Correction = {
  userId: string;
  /** The same id never counts twice, so a correction can safely be sent again. */
  correctionId: string;
  points: number;
  reason: string;
};

export async function getPendingDocuments(): Promise<PendingDocument[]> {
  const response = await apiClient.get('/api/admin/documents/pending', {
    params: { size: PENDING_DOCUMENTS_LIMIT },
  });
  return parsePayload(unwrapEnvelope(response.data), z.array(pendingDocumentSchema));
}

export async function decideDocument({ documentId, approved, reason }: DocumentDecision): Promise<void> {
  await apiClient.post(`/api/admin/documents/${documentId}/decision`, { approved, reason });
}

export async function getRewardRules(): Promise<RewardRule[]> {
  const response = await apiClient.get('/api/admin/rewards/rules');
  return parsePayload(unwrapEnvelope(response.data), z.array(rewardRuleSchema));
}

/** @param rule - Keeps the version that was edited, so nobody overwrites a newer one */
export async function updateRewardRule({ code, ...update }: RewardRule): Promise<RewardRule> {
  const response = await apiClient.put(`/api/admin/rewards/rules/${code}`, update);
  return parsePayload(unwrapEnvelope(response.data), rewardRuleSchema);
}

/** @param identifier - A complete email address or phone number with country code */
export async function findRewardPerson(identifier: string): Promise<RewardPerson> {
  const response = await apiClient.post('/api/admin/rewards/people/search', { identifier });
  return parsePayload(unwrapEnvelope(response.data), rewardPersonSchema);
}

export async function getRewardPerson(userId: string): Promise<RewardPerson> {
  const response = await apiClient.get(`/api/admin/rewards/people/${userId}`);
  return parsePayload(unwrapEnvelope(response.data), rewardPersonSchema);
}

/** @param page - Starts at 0 */
export async function getLedger(userId: string, page: number): Promise<LedgerPage> {
  const response = await apiClient.get(`/api/admin/rewards/people/${userId}/history`, { params: { page } });
  return parsePayload(unwrapEnvelope(response.data), ledgerPageSchema);
}

export async function correctPoints({ userId, ...correction }: Correction): Promise<RewardPerson> {
  const response = await apiClient.post(`/api/admin/rewards/people/${userId}/corrections`, correction);
  return parsePayload(unwrapEnvelope(response.data), rewardPersonSchema);
}

export async function reverseEntry(entryId: string, reason: string): Promise<RewardPerson> {
  const response = await apiClient.post(`/api/admin/rewards/entries/${entryId}/reversal`, { reason });
  return parsePayload(unwrapEnvelope(response.data), rewardPersonSchema);
}

export async function getRepeatedPairs(): Promise<RepeatedPair[]> {
  const response = await apiClient.get('/api/admin/donations/repeated-pairs');
  return parsePayload(unwrapEnvelope(response.data), z.array(repeatedPairSchema));
}

export async function getDisputes(): Promise<Dispute[]> {
  const response = await apiClient.get('/api/admin/disputes');
  return parsePayload(unwrapEnvelope(response.data), z.array(disputeSchema));
}

export async function decideDispute({ requestId, approved, reason }: DisputeDecision): Promise<void> {
  await apiClient.post(`/api/admin/disputes/${requestId}/decision`, { approved, reason });
}

export async function getReports(): Promise<UserReport[]> {
  const response = await apiClient.get('/api/admin/reports');
  return parsePayload(unwrapEnvelope(response.data), z.array(reportSchema));
}

export async function decideReport({ report, justified, note }: ReportDecision): Promise<void> {
  await apiClient.post(`/api/admin/reports/${report.source}/${report.id}/decision`, { justified, note });
}

export async function getSuspendedPeople(): Promise<SuspendedPerson[]> {
  const response = await apiClient.get('/api/admin/accounts/suspended');
  return parsePayload(unwrapEnvelope(response.data), z.array(suspendedPersonSchema));
}

export async function getAccountStatus(userId: string): Promise<AccountStatus> {
  const response = await apiClient.get(`/api/admin/accounts/${userId}`);
  return parsePayload(unwrapEnvelope(response.data), accountStatusSchema);
}

export async function changeSuspension({ userId, suspend, reason }: SuspensionChange): Promise<AccountStatus> {
  const action = suspend ? 'suspend' : 'lift';
  const response = await apiClient.post(`/api/admin/accounts/${userId}/${action}`, { reason });
  return parsePayload(unwrapEnvelope(response.data), accountStatusSchema);
}
