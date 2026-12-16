import { privacyApi } from '../privacy-api';

const mockGet = jest.fn<Promise<{ data: unknown }>, unknown[]>();
const mockPut = jest.fn<Promise<{ data: unknown }>, unknown[]>();

jest.mock('../client', () => ({
  apiClient: {
    get: (...args: unknown[]) => mockGet(...args),
    put: (...args: unknown[]) => mockPut(...args),
  },
}));

const settings = { discoverable: true, showName: false, showDonationCount: true };

describe('privacyApi', () => {
  it('reads the settings', async () => {
    mockGet.mockResolvedValue({ data: { success: { data: settings } } });

    await expect(privacyApi.getSettings()).resolves.toEqual(settings);
  });

  it('sends only what changed and returns what the server saved', async () => {
    mockPut.mockResolvedValue({ data: { success: { data: settings } } });

    await expect(privacyApi.updateSettings({ showName: false })).resolves.toEqual(settings);
    expect(mockPut).toHaveBeenCalledWith('/api/user/me/privacy', { showName: false });
  });

  it('rejects an answer from a server without these settings', async () => {
    mockGet.mockResolvedValue({ data: { success: { data: { showEmail: false } } } });

    await expect(privacyApi.getSettings()).rejects.toMatchObject({ kind: 'parse' });
  });
});
