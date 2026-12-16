import { safetyApi } from '../safety-api';

const mockPost = jest.fn<Promise<{ data: unknown }>, unknown[]>();
const mockGet = jest.fn<Promise<{ data: unknown }>, unknown[]>();

jest.mock('../client', () => ({
  apiClient: {
    post: (...args: unknown[]) => mockPost(...args),
    get: (...args: unknown[]) => mockGet(...args),
  },
}));

describe('safetyApi', () => {
  beforeEach(() => {
    mockPost.mockReset().mockResolvedValue({ data: { message: 'ok' } });
    mockGet.mockReset();
  });

  it('reads the blocked people the backend returns', async () => {
    const blocked = {
      blockId: 'block-1',
      userId: 'user-2',
      username: 'Karim Ahmed',
      avatarUrl: null,
      blockedAt: '2026-12-16T09:00:00Z',
    };
    mockGet.mockResolvedValue({ data: { success: { data: [blocked] } } });

    await expect(safetyApi.getBlockedUsers()).resolves.toEqual([
      { userId: 'user-2', username: 'Karim Ahmed', blockedAt: '2026-12-16T09:00:00Z' },
    ]);
  });

  it('reports a conversation through its chat', async () => {
    await safetyApi.reportUser({ userId: 'user-2', reason: 'SPAM', chatId: 'chat-1' });

    expect(mockPost).toHaveBeenCalledWith('/api/v1/chats/chat-1/report', { reason: 'SPAM' });
  });

  it('reports a person outside a chat', async () => {
    await safetyApi.reportUser({ userId: 'user-2', reason: 'SCAM' });

    expect(mockPost).toHaveBeenCalledWith('/api/v1/reports', {
      reportedEntityType: 'USER',
      reportedEntityId: 'user-2',
      reportedUserId: 'user-2',
      category: 'SCAM',
    });
  });
});
