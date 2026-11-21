import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { type PropsWithChildren, useEffect } from 'react';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { queryClient, setupQueryRuntime } from '@/lib/query-client';
import { appFonts, paperTheme } from '@/theme';

import { SessionBootstrap } from './session-bootstrap';

void SplashScreen.preventAutoHideAsync().catch(() => {
  // The splash screen may already be hidden (e.g. during fast refresh).
});

export function AppProviders({ children }: PropsWithChildren) {
  const [fontsLoaded, fontError] = useFonts(appFonts);
  const fontsReady = fontsLoaded || fontError !== null;

  useEffect(() => setupQueryRuntime(), []);

  useEffect(() => {
    if (!fontsReady) {
      return;
    }

    void SplashScreen.hideAsync().catch(() => {});
  }, [fontsReady]);

  useEffect(() => {
    if (__DEV__ && fontError) {
      console.warn('Inter failed to load; falling back to system fonts.');
    }
  }, [fontError]);

  if (!fontsReady) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <PaperProvider theme={paperTheme}>
          <SessionBootstrap>{children}</SessionBootstrap>
        </PaperProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
