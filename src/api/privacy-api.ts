import { z } from 'zod';

import { apiClient } from './client';
import { parsePayload, unwrapEnvelope } from './envelope';

/**
 * What a donor lets other people see
 *
 * - GET /api/user/me/privacy
 * - PUT /api/user/me/privacy - Changes only the settings that are sent
 */
const privacySettingsSchema = z.object({
  discoverable: z.boolean(),
  showName: z.boolean(),
  showDonationCount: z.boolean(),
});

export type PrivacySettings = z.infer<typeof privacySettingsSchema>;

async function getSettings(): Promise<PrivacySettings> {
  const response = await apiClient.get('/api/user/me/privacy');
  return parsePayload(unwrapEnvelope(response.data), privacySettingsSchema);
}

async function updateSettings(changes: Partial<PrivacySettings>): Promise<PrivacySettings> {
  const response = await apiClient.put('/api/user/me/privacy', changes);
  return parsePayload(unwrapEnvelope(response.data), privacySettingsSchema);
}

export const privacyApi = { getSettings, updateSettings };
