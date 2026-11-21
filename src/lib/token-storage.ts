import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { TokenPair } from '@/api/schemas';

const ACCESS_TOKEN_KEY = 'sondhan.auth.access-token';
const REFRESH_TOKEN_KEY = 'sondhan.auth.refresh-token';

// Tokens never migrate to a restored device and stay unavailable while locked.
const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

/**
 * SecureStore-backed token storage with an in-memory mirror so the Axios
 * request interceptor can read the access token synchronously.
 * Falls back to localStorage on web since SecureStore is not supported.
 */
let accessToken: string | null = null;
let refreshToken: string | null = null;

// Web storage fallback (localStorage)
const webStorage = {
  async getItem(key: string): Promise<string | null> {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
    return null;
  },
  async setItem(key: string, value: string): Promise<void> {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  },
  async removeItem(key: string): Promise<void> {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  },
};

// Platform-specific storage adapter
const storage = Platform.OS === 'web' ? webStorage : {
  async getItem(key: string): Promise<string | null> {
    return SecureStore.getItemAsync(key, options);
  },
  async setItem(key: string, value: string): Promise<void> {
    return SecureStore.setItemAsync(key, value, options);
  },
  async removeItem(key: string): Promise<void> {
    return SecureStore.deleteItemAsync(key, options);
  },
};

export const tokenStorage = {
  /** Loads persisted tokens into memory. Returns null unless both are present. */
  async hydrate(): Promise<TokenPair | null> {
    const [storedAccess, storedRefresh] = await Promise.all([
      storage.getItem(ACCESS_TOKEN_KEY),
      storage.getItem(REFRESH_TOKEN_KEY),
    ]);

    if (!storedAccess || !storedRefresh) {
      if (storedAccess || storedRefresh) {
        await tokenStorage.clear();
      }
      return null;
    }

    accessToken = storedAccess;
    refreshToken = storedRefresh;
    return { accessToken, refreshToken };
  },

  getAccessToken(): string | null {
    return accessToken;
  },

  getRefreshToken(): string | null {
    return refreshToken;
  },

  async save(tokens: TokenPair): Promise<void> {
    accessToken = tokens.accessToken;
    refreshToken = tokens.refreshToken;

    try {
      await Promise.all([
        storage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken),
        storage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken),
      ]);
    } catch (error) {
      accessToken = null;
      refreshToken = null;
      throw error;
    }
  },

  /** Never throws: local sign-out must always succeed. */
  async clear(): Promise<void> {
    accessToken = null;
    refreshToken = null;

    await Promise.allSettled([
      storage.removeItem(ACCESS_TOKEN_KEY),
      storage.removeItem(REFRESH_TOKEN_KEY),
    ]);
  },
};
