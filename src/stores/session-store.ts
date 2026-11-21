import { create } from 'zustand';

import { authApi } from '@/api/auth-api';
import { toApiError } from '@/api/errors';
import type { TokenPair, UserProfile } from '@/api/schemas';
import { onSessionInvalidated } from '@/api/token-manager';
import { fetchCurrentUser } from '@/api/user-api';
import { queryClient } from '@/lib/query-client';
import { tokenStorage } from '@/lib/token-storage';

export type SessionStatus = 'initializing' | 'authenticated' | 'unauthenticated';

type SessionState = {
  status: SessionStatus;
  profile: UserProfile | null;
  /** Restores tokens, then validates the session against the backend. */
  initialize: () => Promise<void>;
  /** Persists a fresh token pair and marks the user signed in. */
  startSession: (tokens: TokenPair) => Promise<void>;
  /** Re-reads the profile; used after profile edits and on app resume. */
  refreshProfile: () => Promise<void>;
  /** Clears local state first, then revokes tokens server-side (best effort). */
  signOut: () => Promise<void>;
};

let initializationStarted = false;

export const useSessionStore = create<SessionState>((set, get) => ({
  status: 'initializing',
  profile: null,

  initialize: async () => {
    if (initializationStarted) {
      return;
    }
    initializationStarted = true;

    let tokens: TokenPair | null;
    try {
      tokens = await tokenStorage.hydrate();
    } catch {
      set({ status: 'unauthenticated', profile: null });
      return;
    }

    if (!tokens) {
      set({ status: 'unauthenticated', profile: null });
      return;
    }

    try {
      const profile = await fetchCurrentUser();
      set({ status: 'authenticated', profile });
    } catch (error) {
      const apiError = toApiError(error);

      if (apiError.status === 401) {
        await tokenStorage.clear();
        set({ status: 'unauthenticated', profile: null });
        return;
      }

      // Offline or server outage: keep the stored session rather than logging
      // the user out, and let individual requests surface the failure.
      set({ status: 'authenticated', profile: null });
    }
  },

  startSession: async (tokens) => {
    await tokenStorage.save(tokens);
    set({ status: 'authenticated', profile: null });
    void get().refreshProfile();
  },

  refreshProfile: async () => {
    if (get().status !== 'authenticated') {
      return;
    }

    try {
      const profile = await fetchCurrentUser();
      set({ profile });
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.status === 401) {
        await tokenStorage.clear();
        queryClient.clear();
        set({ status: 'unauthenticated', profile: null });
      }
    }
  },

  signOut: async () => {
    const accessToken = tokenStorage.getAccessToken();
    const refreshToken = tokenStorage.getRefreshToken();

    await tokenStorage.clear();
    queryClient.clear();
    set({ status: 'unauthenticated', profile: null });

    if (accessToken || refreshToken) {
      try {
        await authApi.logout(accessToken, refreshToken);
      } catch {
        // Tokens are already gone locally; server-side revocation expires
        // naturally if the network is unavailable.
      }
    }
  },
}));

// A failed refresh clears credentials centrally; reflect that in the UI and
// drop any cached data belonging to the previous session.
onSessionInvalidated(() => {
  queryClient.clear();
  useSessionStore.setState({ status: 'unauthenticated', profile: null });
});
