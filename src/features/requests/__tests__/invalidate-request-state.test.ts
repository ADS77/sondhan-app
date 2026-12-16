import { QueryClient, type QueryKey } from '@tanstack/react-query';

import { activityKeys } from '@/features/activity/use-activity';
import { chatKeys } from '@/features/chat/use-chat';
import { donationKeys } from '@/features/donations/donation-keys';
import { homeKeys } from '@/features/home/home-keys';
import { invitationKeys } from '@/features/invitations/invitation-keys';

import { invalidateRequestState } from '../invalidate-request-state';
import { requestKeys } from '../request-keys';

// The key modules sit next to hooks that import the configured HTTP client
jest.mock('@/api/client', () => ({ apiClient: {} }));

const AFFECTED: [string, QueryKey][] = [
  ['request detail', requestKeys.detail('request-1')],
  ['request lists', requestKeys.list({ scope: 'MINE' })],
  ['invitations', invitationKeys.forRequest('request-1')],
  ['donor activity', activityKeys.donor()],
  ['requester activity', activityKeys.requester()],
  ['conversations', chatKeys.conversations()],
  ['donation history', donationKeys.history()],
  ['open requests on home', homeKeys.activeRequests()],
];

function isStale(client: QueryClient, key: QueryKey): boolean | undefined {
  return client.getQueryState(key)?.isInvalidated;
}

describe('invalidateRequestState', () => {
  let client: QueryClient;

  beforeEach(() => {
    client = new QueryClient();
  });

  afterEach(() => {
    client.clear();
  });

  it.each(AFFECTED)('refreshes %s', (_, key) => {
    client.setQueryData(key, []);

    invalidateRequestState(client);

    expect(isStale(client, key)).toBe(true);
  });

  it('leaves the nearby-donor dashboard alone', () => {
    const key = homeKeys.dashboard(23.7, 90.4);
    client.setQueryData(key, {});

    invalidateRequestState(client);

    expect(isStale(client, key)).toBe(false);
  });
});
