import { create } from 'axios';

import { env } from '@/lib/env';

import { toApiError } from './errors';

export const REQUEST_TIMEOUT_MS = 15_000;

/**
 * Client for public endpoints and token refresh. It has no auth interceptor,
 * so a failed request can never trigger a refresh loop.
 */
export const publicClient = create({
  baseURL: env.apiBaseUrl,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

publicClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(toApiError(error)),
);
