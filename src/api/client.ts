import {
  create,
  isAxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';

import { env } from '@/lib/env';
import { tokenStorage } from '@/lib/token-storage';

import { extractErrorCode, toApiError } from './errors';
import { REQUEST_TIMEOUT_MS } from './public-client';
import { refreshAccessToken } from './token-manager';

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

/** Codes that mean the access token is no longer usable but the session is. */
const REFRESHABLE_CODES = new Set(['EXPIRED', 'REVOKED']);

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

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!isAxiosError(error)) {
      throw toApiError(error);
    }

    const config = error.config as RetriableRequestConfig | undefined;
    const status = error.response?.status;
    const code = error.response ? extractErrorCode(error.response.data) : undefined;

    const canRefresh =
      config !== undefined &&
      !config._retry &&
      status === 401 &&
      code !== undefined &&
      REFRESHABLE_CODES.has(code);

    if (!canRefresh) {
      throw toApiError(error);
    }

    config._retry = true;

    try {
      const accessToken = await refreshAccessToken();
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
