import { Redirect, Stack } from 'expo-router';

import { LoadingState } from '@/components/ui';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

/** Only unauthenticated users may see these screens. */
export default function AuthLayout() {
  const status = useSessionStore((state) => state.status);

  if (status === 'initializing') {
    return <LoadingState message="Restoring your session…" />;
  }

  if (status === 'authenticated') {
    return <Redirect href="/" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
