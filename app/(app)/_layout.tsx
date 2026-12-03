import { Redirect, Tabs } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { LoadingState } from '@/components/ui';
import { useUnreadMessageCount } from '@/features/chat/use-chat';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

/** Authenticated area with bottom tabs. Unauthenticated visitors are sent to sign in. */
export default function AppLayout() {
  const status = useSessionStore((state) => state.status);
  const { data: unreadMessageCount = 0 } = useUnreadMessageCount(true);
  const insets = useSafeAreaInsets();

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
          paddingBottom: insets.bottom + 8,
          height: 64 + insets.bottom,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          lineHeight: 18,
          marginTop: 4,
        },
        // Performance optimizations
        lazy: false, // Preload all tabs instead of lazy loading
        unmountOnBlur: false, // Keep screens mounted when switching tabs
      }}
    >
      <Tabs.Screen
        name="(home)"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWrapper focused={focused}>
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
                <Path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
              </Svg>
            </TabIconWrapper>
          ),
        }}
      />
      <Tabs.Screen
        name="(donors)"
        options={{
          title: 'Donors',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWrapper focused={focused}>
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
                <Circle cx="11" cy="11" r="7" />
                <Path d="m20 20-3.5-3.5" />
              </Svg>
            </TabIconWrapper>
          ),
        }}
      />
      <Tabs.Screen
        name="(requests)"
        options={{
          title: 'Requests',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWrapper focused={focused}>
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
                <Path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
              </Svg>
            </TabIconWrapper>
          ),
        }}
      />
      <Tabs.Screen
        name="(activity)"
        options={{
          title: 'Activity',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWrapper focused={focused}>
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
                <Path d="M3 12h4l3-8 4 16 3-8h4" />
              </Svg>
            </TabIconWrapper>
          ),
          tabBarBadge: unreadMessageCount > 0 ? unreadMessageCount : undefined,
        }}
      />
      <Tabs.Screen
        name="(profile)"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWrapper focused={focused}>
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
                <Circle cx="12" cy="8" r="4" />
                <Path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
              </Svg>
            </TabIconWrapper>
          ),
        }}
      />
    </Tabs>
  );
}

/** Tab icon wrapper with active state indicator */
const TabIconWrapper = React.memo(({ focused, children }: { focused: boolean; children: React.ReactNode }) => {
  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        width: 56,
        height: 32,
        borderRadius: 16,
        backgroundColor: focused ? '#FFF7F8' : 'transparent',
      }}
    >
      {children}
    </View>
  );
});
