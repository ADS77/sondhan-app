import { Stack } from 'expo-router';

import { colors } from '@/theme';

export default function DonorsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
