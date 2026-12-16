import { Redirect, Stack } from 'expo-router';

import { isSystemAdmin } from '@/features/admin/admin-rules';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

/** Admin screens. Anyone else who gets here by a link goes back to their profile. */
export default function AdminLayout() {
  const isAdmin = useSessionStore((state) => isSystemAdmin(state.profile));

  if (!isAdmin) {
    return <Redirect href={'/(profile)' as any} />;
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
