import { Redirect, Tabs } from 'expo-router';
import { Text } from 'react-native';

import { LoadingState } from '@/components/ui';
import { useUnreadMessageCount } from '@/features/chat/use-chat';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

/** Authenticated area with bottom tabs. Unauthenticated visitors are sent to sign in. */
export default function AppLayout() {
  const status = useSessionStore((state) => state.status);
  const { data: unreadMessageCount = 0 } = useUnreadMessageCount(true);

  if (status === 'initializing') {
    return <LoadingState message="Restoring your session…" />;
  }

  if (status === 'unauthenticated') {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: 8,
          paddingBottom: 8,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="(home)"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <TabIcon icon="🏠" color={color} />,
        }}
      />
      <Tabs.Screen
        name="(donors)"
        options={{
          title: 'Donors',
          tabBarIcon: ({ color }) => <TabIcon icon="🔍" color={color} />,
        }}
      />
      <Tabs.Screen
        name="(requests)"
        options={{
          title: 'Requests',
          tabBarIcon: ({ color }) => <TabIcon icon="📋" color={color} />,
        }}
      />
      <Tabs.Screen
        name="(activity)"
        options={{
          title: 'Activity',
          tabBarIcon: ({ color }) => <TabIcon icon="📊" color={color} />,
          tabBarBadge: unreadMessageCount > 0 ? unreadMessageCount : undefined,
        }}
      />
      <Tabs.Screen
        name="(profile)"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabIcon icon="👤" color={color} />,
        }}
      />
    </Tabs>
  );
}

/** Simple tab icon component (temporary - will be replaced with proper icons later) */
function TabIcon({ icon, color }: { icon: string; color: string }) {
  return <Text style={{ fontSize: 24, color }}>{icon}</Text>;
}
