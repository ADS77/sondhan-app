import type { QueryClient } from '@tanstack/react-query';

import { activityKeys } from '@/features/activity/use-activity';
import { chatKeys } from '@/features/chat/use-chat';
import { donationKeys } from '@/features/donations/donation-keys';
import { homeKeys } from '@/features/home/home-keys';
import { invitationKeys } from '@/features/invitations/invitation-keys';

import { requestKeys } from './request-keys';

/**
 * Refreshes everything derived from a blood request. Creating, accepting,
 * withdrawing, cancelling, completing and reviewing all change the request, its
 * invitations, its chat and the lists built from them, so they share this.
 */
export function invalidateRequestState(queryClient: QueryClient): void {
  const affectedKeys = [
    requestKeys.all,
    invitationKeys.all,
    activityKeys.all,
    chatKeys.all,
    donationKeys.all,
    homeKeys.activeRequests(),
  ];
  affectedKeys.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey }));
}
