import type { BloodRequestListParams } from '@/api/requests-api';

/** Query keys for blood requests. Kept apart from the hooks to avoid import cycles. */
export const requestKeys = {
  all: ['requests'] as const,
  lists: () => [...requestKeys.all, 'list'] as const,
  list: (params: BloodRequestListParams) => [...requestKeys.lists(), params] as const,
  details: () => [...requestKeys.all, 'detail'] as const,
  detail: (id: string) => [...requestKeys.details(), id] as const,
};
