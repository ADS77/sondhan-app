import { type PropsWithChildren, useEffect } from 'react';

import { useSessionStore } from '@/stores/session-store';

/** Starts session restoration once, after the provider tree is mounted. */
export function SessionBootstrap({ children }: PropsWithChildren) {
  useEffect(() => {
    void useSessionStore.getState().initialize();
  }, []);

  return <>{children}</>;
}
