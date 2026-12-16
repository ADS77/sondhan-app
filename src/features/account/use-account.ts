import { useMutation } from '@tanstack/react-query';
import { Share } from 'react-native';

import { deleteMyAccount, exportMyData } from '@/api/user-api';
import { useSessionStore } from '@/stores/session-store';

/** Opens the share sheet with everything stored about the user, as readable JSON. */
export function useDataExport() {
  return useMutation({
    mutationFn: async () => {
      const data = await exportMyData();
      await Share.share({ title: 'My Sondhan data', message: JSON.stringify(data, null, 2) });
    },
  });
}

/** Deletes the account, then signs out on this phone. */
export function useDeleteAccount() {
  const signOut = useSessionStore((state) => state.signOut);

  return useMutation({
    mutationFn: async () => {
      await deleteMyAccount();
      await signOut();
    },
  });
}
