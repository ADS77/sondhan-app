import { tokenStorage } from '@/lib/token-storage';

import { authApi } from './auth-api';
import { toApiError } from './errors';

let refreshInFlight: Promise<string | null> | null = null;

const invalidationListeners = new Set<() => void>();

/** Notifies the session layer that stored credentials are no longer valid. */
export function onSessionInvalidated(listener: () => void): () => void {
  invalidationListeners.add(listener);
  return () => {
    invalidationListeners.delete(listener);
  };
}

function invalidateSession(): void {
  for (const listener of invalidationListeners) {
    listener();
  }
}

async function performRefresh(): Promise<string | null> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) {
    invalidateSession();
    return null;
  }

  try {
    const tokens = await authApi.refresh(refreshToken);
    await tokenStorage.save(tokens);
    return tokens.accessToken;
  } catch (error) {
    const apiError = toApiError(error);

    // Definitive rejections end the session. Network/timeout/5xx failures do
    // not: the user keeps their session and can retry when back online.
    if (apiError.status === 400 || apiError.status === 401 || apiError.status === 403) {
      await tokenStorage.clear();
      invalidateSession();
    }

    throw apiError;
  }
}

/**
 * Single-flight refresh. Concurrent 401s share one refresh request because a
 * refresh token can only be used once — parallel refreshes would revoke the
 * user's whole token family on the backend.
 */
export function refreshAccessToken(): Promise<string | null> {
  if (!refreshInFlight) {
    refreshInFlight = performRefresh().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}
