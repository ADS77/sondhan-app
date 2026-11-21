import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  cancelBloodRequest,
  createBloodRequest,
  deleteBloodRequest,
  fulfillBloodRequest,
  getBloodRequestById,
  getBloodRequests,
  getMyBloodRequests,
  getNearbyBloodRequests,
  updateBloodRequest,
} from '@/api/requests-api';
import type {
  BloodRequest,
  CreateBloodRequestRequest,
  UpdateBloodRequestRequest,
} from '@/api/schemas';
import { useSessionStore } from '@/stores/session-store';

/** Query keys for blood requests */
export const bloodRequestKeys = {
  all: ['bloodRequests'] as const,
  lists: () => [...bloodRequestKeys.all, 'list'] as const,
  list: (filters: { status?: string }) => [...bloodRequestKeys.lists(), filters] as const,
  myLists: () => [...bloodRequestKeys.all, 'myList'] as const,
  myList: (userId: string, status?: string) =>
    [...bloodRequestKeys.myLists(), userId, status] as const,
  nearby: (lat: number, lng: number, radius: number) =>
    [...bloodRequestKeys.all, 'nearby', lat, lng, radius] as const,
  details: () => [...bloodRequestKeys.all, 'detail'] as const,
  detail: (id: string) => [...bloodRequestKeys.details(), id] as const,
};

/**
 * Hook to fetch all blood requests (with optional status filter).
 *
 * @param status - Optional status filter ('all', 'active', 'fulfilled', 'cancelled', 'expired')
 */
export function useBloodRequests(status?: string) {
  return useQuery({
    queryKey: bloodRequestKeys.list({ status }),
    queryFn: () => getBloodRequests(status),
  });
}

/**
 * Hook to fetch a single blood request by ID.
 *
 * @param id - Request ID
 */
export function useBloodRequest(id: string) {
  return useQuery({
    queryKey: bloodRequestKeys.detail(id),
    queryFn: () => getBloodRequestById(id),
    enabled: !!id,
  });
}

/**
 * Hook to fetch the current user's blood requests.
 *
 * @param status - Optional status filter
 */
export function useMyBloodRequests(status?: string) {
  const profile = useSessionStore((state) => state.profile);
  const userId = profile?.id ?? '';

  return useQuery({
    queryKey: bloodRequestKeys.myList(userId, status),
    queryFn: () => getMyBloodRequests(userId, status),
    enabled: !!userId,
  });
}

/**
 * Hook to fetch nearby blood requests.
 *
 * @param latitude - User latitude
 * @param longitude - User longitude
 * @param radiusKm - Search radius in kilometers
 */
export function useNearbyBloodRequests(
  latitude: number,
  longitude: number,
  radiusKm: number = 10
) {
  return useQuery({
    queryKey: bloodRequestKeys.nearby(latitude, longitude, radiusKm),
    queryFn: () => getNearbyBloodRequests(latitude, longitude, radiusKm),
    enabled: !!latitude && !!longitude,
  });
}

/**
 * Hook to create a new blood request.
 */
export function useCreateBloodRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateBloodRequestRequest) => createBloodRequest(request),
    onSuccess: () => {
      // Invalidate all blood request lists
      queryClient.invalidateQueries({ queryKey: bloodRequestKeys.lists() });
      queryClient.invalidateQueries({ queryKey: bloodRequestKeys.myLists() });
    },
  });
}

/**
 * Hook to update an existing blood request.
 */
export function useUpdateBloodRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdateBloodRequestRequest }) =>
      updateBloodRequest(id, updates),
    onSuccess: (data) => {
      // Invalidate the specific request and all lists
      queryClient.invalidateQueries({ queryKey: bloodRequestKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: bloodRequestKeys.lists() });
      queryClient.invalidateQueries({ queryKey: bloodRequestKeys.myLists() });
    },
  });
}

/**
 * Hook to delete a blood request.
 */
export function useDeleteBloodRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteBloodRequest(id),
    onSuccess: () => {
      // Invalidate all blood request lists
      queryClient.invalidateQueries({ queryKey: bloodRequestKeys.lists() });
      queryClient.invalidateQueries({ queryKey: bloodRequestKeys.myLists() });
    },
  });
}

/**
 * Hook to cancel a blood request.
 */
export function useCancelBloodRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cancelBloodRequest(id),
    onSuccess: (data) => {
      // Invalidate the specific request and all lists
      queryClient.invalidateQueries({ queryKey: bloodRequestKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: bloodRequestKeys.lists() });
      queryClient.invalidateQueries({ queryKey: bloodRequestKeys.myLists() });
    },
  });
}

/**
 * Hook to mark a blood request as fulfilled.
 */
export function useFulfillBloodRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => fulfillBloodRequest(id),
    onSuccess: (data) => {
      // Invalidate the specific request and all lists
      queryClient.invalidateQueries({ queryKey: bloodRequestKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: bloodRequestKeys.lists() });
      queryClient.invalidateQueries({ queryKey: bloodRequestKeys.myLists() });
    },
  });
}
