import {
  create,
  isAxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';

import { env } from '@/lib/env';
import { tokenStorage } from '@/lib/token-storage';

import { toApiError } from './errors';
import { REQUEST_TIMEOUT_MS } from './public-client';
import { refreshAccessToken } from './token-manager';

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

/** Authenticated client used by every non-auth endpoint. */
export const apiClient = create({
  baseURL: env.apiBaseUrl,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const accessToken = tokenStorage.getAccessToken();
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return config;
});

/**
 * A slow request can fail after another one already refreshed the tokens. Then
 * the stored token is newer than the rejected one and only needs a retry.
 */
async function getNewerAccessToken(rejected: InternalAxiosRequestConfig): Promise<string | null> {
  const stored = tokenStorage.getAccessToken();
  if (stored && rejected.headers.get('Authorization') !== `Bearer ${stored}`) {
    return stored;
  }
  return refreshAccessToken();
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!isAxiosError(error)) {
      throw toApiError(error);
    }

    const config = error.config as RetriableRequestConfig | undefined;
    const status = error.response?.status;

    if (!config || config._retry || status !== 401) {
      throw toApiError(error);
    }

    config._retry = true;

    try {
      const accessToken = await getNewerAccessToken(config);
      if (!accessToken) {
        throw toApiError(error);
      }

      config.headers.set('Authorization', `Bearer ${accessToken}`);
      return await apiClient.request(config);
    } catch (refreshError) {
      throw toApiError(refreshError);
    }
  },
);
