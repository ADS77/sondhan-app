import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Linking } from 'react-native';

import {
  changeSuspension,
  correctPoints,
  decideDispute,
  decideDocument,
  decideReport,
  findRewardPerson,
  getAccountStatus,
  getDisputes,
  getLedger,
  getPendingDocuments,
  getRepeatedPairs,
  getReports,
  getRewardPerson,
  getRewardRules,
  getSuspendedPeople,
  reverseEntry,
  updateRewardRule,
} from '@/api/admin-api';
import { getDocumentUrl } from '@/api/documents-api';

const adminKeys = {
  documents: ['admin', 'documents'] as const,
  disputes: ['admin', 'disputes'] as const,
  reports: ['admin', 'reports'] as const,
  rules: ['admin', 'rules'] as const,
  pairs: ['admin', 'pairs'] as const,
  people: ['admin', 'people'] as const,
  person: (userId: string) => [...adminKeys.people, userId] as const,
  accounts: ['admin', 'accounts'] as const,
  suspended: () => [...adminKeys.accounts, 'suspended'] as const,
  account: (userId: string) => [...adminKeys.accounts, userId] as const,
  ledger: (userId: string) => [...adminKeys.person(userId), 'ledger'] as const,
};

export function usePendingDocuments() {
  return useQuery({
    queryKey: adminKeys.documents,
    queryFn: getPendingDocuments,
    refetchOnMount: 'always',
  });
}

/** Opens a file in the browser. The link only works for a few minutes, so it is never kept. */
export function useOpenDocument() {
  return useMutation({
    mutationFn: async (documentId: string) => {
      await Linking.openURL(await getDocumentUrl(documentId));
    },
  });
}

export function useDecideDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: decideDocument,
    // Also after a failure: another admin may have decided already.
    // Not awaited: the new list removes the form, which first has to close itself.
    onSettled: () => void queryClient.invalidateQueries({ queryKey: adminKeys.documents }),
  });
}

export function useDisputes() {
  return useQuery({ queryKey: adminKeys.disputes, queryFn: getDisputes, refetchOnMount: 'always' });
}

export function useDecideDispute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: decideDispute,
    // Not awaited, for the same reason as with documents
    onSettled: () => void queryClient.invalidateQueries({ queryKey: adminKeys.disputes }),
  });
}

export function useReports() {
  return useQuery({ queryKey: adminKeys.reports, queryFn: getReports, refetchOnMount: 'always' });
}

export function useDecideReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: decideReport,
    // Not awaited, for the same reason as with documents
    onSettled: () => void queryClient.invalidateQueries({ queryKey: adminKeys.reports }),
  });
}

export function useRewardRules() {
  return useQuery({ queryKey: adminKeys.rules, queryFn: getRewardRules, refetchOnMount: 'always' });
}

export function useUpdateRewardRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateRewardRule,
    // Also after a failure: another admin may have changed the rule.
    // Not awaited: the new version replaces the form, which first has to close itself.
    onSettled: () => void queryClient.invalidateQueries({ queryKey: adminKeys.rules }),
  });
}

export function useFindPerson() {
  return useMutation({ mutationFn: findRewardPerson });
}

export function useRewardPerson(userId: string) {
  return useQuery({
    queryKey: adminKeys.person(userId),
    queryFn: () => getRewardPerson(userId),
    refetchOnMount: 'always',
  });
}

export function useLedger(userId: string) {
  return useInfiniteQuery({
    queryKey: adminKeys.ledger(userId),
    queryFn: ({ pageParam }) => getLedger(userId, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
    refetchOnMount: 'always',
  });
}

export function useCorrectPoints() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: correctPoints,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.people }),
  });
}

export function useReverseEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ entryId, reason }: { entryId: string; reason: string }) => reverseEntry(entryId, reason),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.people }),
  });
}

export function useRepeatedPairs() {
  return useQuery({ queryKey: adminKeys.pairs, queryFn: getRepeatedPairs, refetchOnMount: 'always' });
}

export function useSuspendedPeople() {
  return useQuery({ queryKey: adminKeys.suspended(), queryFn: getSuspendedPeople, refetchOnMount: 'always' });
}

export function useAccountStatus(userId: string) {
  return useQuery({
    queryKey: adminKeys.account(userId),
    queryFn: () => getAccountStatus(userId),
    refetchOnMount: 'always',
  });
}

export function useChangeSuspension() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: changeSuspension,
    // Also after a failure: another admin may have been faster
    onSettled: () => queryClient.invalidateQueries({ queryKey: adminKeys.accounts }),
  });
}
