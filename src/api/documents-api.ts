import { z } from 'zod';

import { apiClient } from './client';
import { parsePayload, unwrapEnvelope } from './envelope';

/**
 * Documents API
 *
 * Server endpoints (/api/documents):
 * - POST / - Upload a file
 * - GET / - The caller's documents, newest first
 * - GET /:id/download-url - A link that works for a few minutes
 */

const UPLOAD_TIMEOUT_MS = 120_000;

export type DocumentType = 'PROFILE_PHOTO' | 'BLOOD_REPORT';

const documentSchema = z.object({
  id: z.string(),
  docType: z.string(),
  originalFilename: z.string().nullish(),
  createdAtEpochMs: z.number(),
  verificationStatus: z.enum(['UNVERIFIED', 'APPROVED', 'REJECTED']),
  rejectionReason: z.string().nullish(),
});

export type UserDocument = z.infer<typeof documentSchema>;

/** A file on this phone. */
export type LocalFile = {
  uri: string;
  name: string;
  type: string;
  sizeBytes?: number;
};

export async function getMyDocuments(): Promise<UserDocument[]> {
  const response = await apiClient.get('/api/documents');
  return parsePayload(unwrapEnvelope(response.data), z.array(documentSchema));
}

export async function uploadDocument(docType: DocumentType, file: LocalFile): Promise<UserDocument> {
  const form = new FormData();
  form.append('docType', docType);
  // React Native reads the file itself; its type only knows about web files
  form.append('file', { uri: file.uri, name: file.name, type: file.type } as unknown as Blob);

  const response = await apiClient.post('/api/documents', form, {
    // Otherwise the form would be sent as JSON, like every other request
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: UPLOAD_TIMEOUT_MS,
  });
  return parsePayload(unwrapEnvelope(response.data), documentSchema);
}

export async function getDocumentUrl(documentId: string): Promise<string> {
  const response = await apiClient.get(`/api/documents/${documentId}/download-url`);
  return parsePayload(unwrapEnvelope(response.data), z.object({ url: z.string() })).url;
}
