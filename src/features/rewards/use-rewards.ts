import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { getBadges, getRewardHistory, getRewardSummary } from '@/api/rewards-api';

const rewardKeys = {
  all: ['rewards'] as const,
  summary: () => [...rewardKeys.all, 'summary'] as const,
  history: () => [...rewardKeys.all, 'history'] as const,
  badges: () => [...rewardKeys.all, 'badges'] as const,
};

export function useRewardSummary() {
  return useQuery({
    queryKey: rewardKeys.summary(),
    queryFn: getRewardSummary,
    refetchOnWindowFocus: true,
  });
}

export function useBadges() {
  return useQuery({
    queryKey: rewardKeys.badges(),
    queryFn: getBadges,
    refetchOnWindowFocus: true,
  });
}

export function useRewardHistory() {
  return useInfiniteQuery({
    queryKey: rewardKeys.history(),
    queryFn: ({ pageParam }) => getRewardHistory(pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
    refetchOnWindowFocus: true,
  });
}
