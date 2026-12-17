import { getBadges, getRewardHistory, getRewardSummary } from '../rewards-api';

const mockGet = jest.fn<Promise<{ data: unknown }>, unknown[]>();

jest.mock('../client', () => ({
  apiClient: { get: (...args: unknown[]) => mockGet(...args) },
}));

const envelope = (data: unknown) => ({ data: { success: { data } } });

const level = { number: 1, title: 'Newcomer', fromPoints: 0, nextTitle: 'Helper', nextPoints: 100 };

describe('rewards api', () => {
  it('reads the total', async () => {
    mockGet.mockResolvedValue(envelope({ points: 0, level }));

    await expect(getRewardSummary()).resolves.toEqual({ points: 0, level });
  });

  it('reads badges with and without a date', async () => {
    const badge = { code: 'FIRST_DONATION', title: 'First Donation', description: '…', progress: 0, target: 1 };
    const badges = [{ ...badge, earnedAtEpochMs: null }, { ...badge, progress: 1, earnedAtEpochMs: 1 }];
    mockGet.mockResolvedValue(envelope(badges));

    await expect(getBadges()).resolves.toEqual(badges);
  });

  it('reads a page whose list is itself called data', async () => {
    const entry = { id: 'e1', code: 'DONATION_CONFIRMED', points: 100, createdAtEpochMs: 1_766_000_000_000 };
    mockGet.mockResolvedValue(
      envelope({ data: [entry], page: 1, size: 30, totalElements: 31, totalPages: 2, hasNext: false })
    );

    await expect(getRewardHistory(1)).resolves.toEqual({ data: [entry], page: 1, hasNext: false });
    expect(mockGet).toHaveBeenCalledWith('/api/rewards/me/history', { params: { page: 1 } });
  });
});
