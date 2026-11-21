import { ApiError } from '../errors';
import type { TokenPair } from '../schemas';
import { onSessionInvalidated, refreshAccessToken } from '../token-manager';

const mockGetRefreshToken = jest.fn<string | null, []>();
const mockSave = jest.fn<Promise<void>, [TokenPair]>();
const mockClear = jest.fn<Promise<void>, []>();
const mockRefresh = jest.fn<Promise<TokenPair>, [string]>();

jest.mock('@/lib/token-storage', () => ({
  tokenStorage: {
    getRefreshToken: () => mockGetRefreshToken(),
    save: (tokens: TokenPair) => mockSave(tokens),
    clear: () => mockClear(),
  },
}));

jest.mock('../auth-api', () => ({
  authApi: { refresh: (refreshToken: string) => mockRefresh(refreshToken) },
}));

describe('refreshAccessToken', () => {
  beforeEach(() => {
    mockGetRefreshToken.mockReset();
    mockSave.mockReset();
    mockClear.mockReset();
    mockRefresh.mockReset();

    mockGetRefreshToken.mockReturnValue('refresh-1');
    mockClear.mockResolvedValue(undefined);
    mockSave.mockResolvedValue(undefined);
  });

  it('shares one refresh request across concurrent callers', async () => {
    let resolveRefresh: (tokens: TokenPair) => void = () => {};
    mockRefresh.mockReturnValue(
      new Promise<TokenPair>((resolve) => {
        resolveRefresh = resolve;
      }),
    );

    const first = refreshAccessToken();
    const second = refreshAccessToken();

    expect(mockRefresh).toHaveBeenCalledTimes(1);

    resolveRefresh({ accessToken: 'access-2', refreshToken: 'refresh-2' });

    await expect(Promise.all([first, second])).resolves.toEqual(['access-2', 'access-2']);
    expect(mockSave).toHaveBeenCalledTimes(1);
    expect(mockSave).toHaveBeenCalledWith({
      accessToken: 'access-2',
      refreshToken: 'refresh-2',
    });
  });

  it('starts a new refresh after the previous one settles', async () => {
    mockRefresh.mockResolvedValue({ accessToken: 'access-2', refreshToken: 'refresh-2' });

    await refreshAccessToken();
    await refreshAccessToken();

    expect(mockRefresh).toHaveBeenCalledTimes(2);
  });

  it('clears the session when refresh is definitively rejected', async () => {
    const listener = jest.fn();
    const unsubscribe = onSessionInvalidated(listener);
    mockRefresh.mockRejectedValue(new ApiError('revoked', { status: 401, kind: 'http' }));

    await expect(refreshAccessToken()).rejects.toMatchObject({ status: 401 });

    expect(mockClear).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it('keeps the session when refresh fails offline', async () => {
    mockRefresh.mockRejectedValue(new ApiError('offline', { kind: 'network' }));

    await expect(refreshAccessToken()).rejects.toMatchObject({ kind: 'network' });

    expect(mockClear).not.toHaveBeenCalled();
  });

  it('invalidates without a network call when no refresh token exists', async () => {
    mockGetRefreshToken.mockReturnValue(null);
    const listener = jest.fn();
    const unsubscribe = onSessionInvalidated(listener);

    await expect(refreshAccessToken()).resolves.toBeNull();

    expect(mockRefresh).not.toHaveBeenCalled();
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });
});
