import { ApiError } from '../errors';
import type { TokenPair } from '../schemas';
import { onSessionInvalidated, refreshAccessToken, replaceTokens } from '../token-manager';

const mockGetRefreshToken = jest.fn<string | null, []>();
const mockSave = jest.fn<Promise<void>, [TokenPair]>();
const mockClear = jest.fn<Promise<void>, []>();
const mockRefresh = jest.fn<Promise<TokenPair>, [string]>();

jest.mock('@/lib/token-storage', () => ({
  tokenStorage: {
    getAccessToken: () => 'access-1',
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

describe('replaceTokens', () => {
  const newTokens = { accessToken: 'access-9', refreshToken: 'refresh-9' };

  beforeEach(() => {
    mockSave.mockReset().mockResolvedValue(undefined);
    mockRefresh.mockReset().mockResolvedValue({ accessToken: 'access-2', refreshToken: 'refresh-2' });
    mockGetRefreshToken.mockReset().mockReturnValue('refresh-1');
  });

  it('makes rejected requests wait for the new tokens instead of refreshing', async () => {
    let finish: (tokens: TokenPair) => void = () => {};
    const request = jest.fn(() => new Promise<TokenPair>((resolve) => (finish = resolve)));

    const replacing = replaceTokens(request);
    await Promise.resolve();
    await Promise.resolve();
    const waiting = refreshAccessToken();
    finish(newTokens);

    await replacing;
    await expect(waiting).resolves.toBe('access-9');
    expect(mockRefresh).not.toHaveBeenCalled();
    expect(mockSave).toHaveBeenCalledWith(newTokens);
  });

  it('refreshes once and tries again when the access token had expired', async () => {
    const request = jest
      .fn()
      .mockRejectedValueOnce(new ApiError('expired', { status: 401, kind: 'http' }))
      .mockResolvedValueOnce(newTokens);

    await replaceTokens(request);

    expect(mockRefresh).toHaveBeenCalledTimes(1);
    expect(mockSave).toHaveBeenLastCalledWith(newTokens);
  });

  it('keeps the current tokens when the request is refused', async () => {
    const refused = new ApiError('wrong password', { status: 400, kind: 'http' });

    await expect(replaceTokens(() => Promise.reject(refused))).rejects.toBe(refused);

    expect(mockSave).not.toHaveBeenCalled();
    expect(mockRefresh).not.toHaveBeenCalled();
  });
});
