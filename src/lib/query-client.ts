import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { AppState, Platform, type AppStateStatus } from 'react-native';

const MAX_RETRIES = 2;

/**
 * Client errors are not retried, except for timeouts and rate limits.
 * Network failures and 5xx responses get a small bounded retry.
 */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_RETRIES) {
    return false;
  }

  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status !== undefined) {
      return status === 408 || status === 429 || status >= 500;
    }
  }

  return true;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: shouldRetry,
      refetchOnReconnect: true,
      // React Native has no window focus; AppState drives focusManager instead.
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});

/**
 * Connects TanStack Query to device connectivity and foreground state.
 * Returns a cleanup function for the AppState subscription.
 */
export function setupQueryRuntime(): () => void {
  onlineManager.setEventListener((setOnline) =>
    NetInfo.addEventListener((state) => {
      setOnline(state.isConnected === true && state.isInternetReachable !== false);
    }),
  );

  const onAppStateChange = (status: AppStateStatus) => {
    if (Platform.OS !== 'web') {
      focusManager.setFocused(status === 'active');
    }
  };

  const subscription = AppState.addEventListener('change', onAppStateChange);

  return () => subscription.remove();
}
