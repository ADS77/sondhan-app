import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';

import { apiClient } from '../client';

const mockGetAccessToken = jest.fn<string | null, []>();
const mockRefresh = jest.fn<Promise<string | null>, []>();

jest.mock('@/lib/env', () => ({ env: { apiBaseUrl: 'http://api.test' } }));
jest.mock('@/lib/token-storage', () => ({ tokenStorage: { getAccessToken: () => mockGetAccessToken() } }));
jest.mock('../token-manager', () => ({ refreshAccessToken: () => mockRefresh() }));

const sentTokens: unknown[] = [];

/** Rejects every token but `validToken`, with an error code the app does not know. */
function serverAccepting(validToken: string, beforeReject: () => void = () => {}) {
  apiClient.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
    const token = config.headers.get('Authorization');
    sentTokens.push(token);
    const response = { data: {}, status: 200, statusText: '', headers: new AxiosHeaders(), config };
    if (token === `Bearer ${validToken}`) {
      return response;
    }
    beforeReject();
    throw new AxiosError('Unauthorized', '401', config, undefined, {
      ...response,
      status: 401,
      data: { error: 'UNAUTHORIZED' },
    });
  };
}

describe('apiClient on a rejected token', () => {
  beforeEach(() => {
    sentTokens.length = 0;
    mockRefresh.mockReset();
    mockGetAccessToken.mockReset().mockReturnValue('old');
  });

  it('refreshes and retries, whatever code the 401 carries', async () => {
    serverAccepting('new');
    mockRefresh.mockImplementation(async () => {
      mockGetAccessToken.mockReturnValue('new');
      return 'new';
    });

    await expect(apiClient.get('/x')).resolves.toMatchObject({ status: 200 });
    expect(sentTokens).toEqual(['Bearer old', 'Bearer new']);
  });

  it('only retries when another request already refreshed the token', async () => {
    serverAccepting('new', () => mockGetAccessToken.mockReturnValue('new'));

    await expect(apiClient.get('/x')).resolves.toMatchObject({ status: 200 });
    expect(mockRefresh).not.toHaveBeenCalled();
  });

  it('gives up after one retry', async () => {
    serverAccepting('never');
    mockRefresh.mockResolvedValue('new');

    await expect(apiClient.get('/x')).rejects.toMatchObject({ status: 401 });
    expect(mockRefresh).toHaveBeenCalledTimes(1);
    expect(sentTokens).toHaveLength(2);
  });
});
