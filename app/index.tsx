import { Redirect } from 'expo-router';

import { LoadingState } from '@/components/ui';
import { useSessionStore } from '@/stores/session-store';

/**
 * Root index redirects to the appropriate screen based on authentication status.
 * - Authenticated users → main app tabs
 * - Unauthenticated users → login screen
 */
export default function Index() {
  const status = useSessionStore((state) => state.status);

  if (status === 'initializing') {
    return <LoadingState message="Loading…" />;
  }

  if (status === 'authenticated') {
    return <Redirect href="/(app)/(home)" />;
  }

  return <Redirect href="/login" />;
}
