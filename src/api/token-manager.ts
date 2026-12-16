import { tokenStorage } from '@/lib/token-storage';

import { authApi } from './auth-api';
import { toApiError } from './errors';
import type { TokenPair } from './schemas';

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

function runExclusively(task: () => Promise<string | null>): Promise<string | null> {
  const running = task().finally(() => {
    refreshInFlight = null;
  });
  refreshInFlight = running;
  return running;
}

/**
 * Single-flight refresh. Concurrent 401s share one refresh request because a
 * refresh token can only be used once — parallel refreshes would revoke the
 * user's whole token family on the backend.
 */
export function refreshAccessToken(): Promise<string | null> {
  return refreshInFlight ?? runExclusively(performRefresh);
}

async function saveNewTokens(request: TokenRequest): Promise<string> {
  const tokens = await request(tokenStorage.getAccessToken());
  await tokenStorage.save(tokens);
  return tokens.accessToken;
}

type TokenRequest = (accessToken: string | null) => Promise<TokenPair>;

/**
 * Runs a request that revokes the current tokens and answers with new ones.
 * Requests rejected meanwhile wait for the new tokens: refreshing with the
 * revoked one would look like theft to the backend and end the session.
 */
export async function replaceTokens(request: TokenRequest): Promise<void> {
  await refreshInFlight?.catch(() => null);
  try {
    await runExclusively(() => saveNewTokens(request));
  } catch (error) {
    if (toApiError(error).status !== 401) {
      throw error;
    }
    await refreshAccessToken(); // the access token had expired
    await runExclusively(() => saveNewTokens(request));
  }
}
