import { authApi } from '../auth-api';
import { ApiError } from '../errors';

const mockPost = jest.fn<Promise<{ data: unknown }>, unknown[]>();

jest.mock('../public-client', () => ({
  publicClient: {
    post: (...args: unknown[]) => mockPost(...args),
  },
  REQUEST_TIMEOUT_MS: 15_000,
}));

const tokenBody = { access_token: 'access-1', refresh_token: 'refresh-1' };

describe('authApi', () => {
  beforeEach(() => {
    mockPost.mockReset();
  });

  it('reads login tokens from success.data', async () => {
    mockPost.mockResolvedValue({ data: { success: { data: tokenBody } } });

    await expect(authApi.login('rahim@example.com', 'secret')).resolves.toEqual({
      accessToken: 'access-1',
      refreshToken: 'refresh-1',
    });
    expect(mockPost).toHaveBeenCalledWith('/api/auth/login', {
      identifier: 'rahim@example.com',
      password: 'secret',
    });
  });

  it('reads verify-otp tokens from success.data.token_response', async () => {
    mockPost.mockResolvedValue({
      data: { success: { data: { username: 'rahim', token_response: tokenBody } } },
    });

    await expect(
      authApi.verifyOtp({ userId: 'user-1', otp: '123456', purpose: 'REGISTER' }),
    ).resolves.toEqual({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    expect(mockPost).toHaveBeenCalledWith('/api/auth/verify-otp', {
      user_id: 'user-1',
      otp: '123456',
      purpose: 'REGISTER',
    });
  });

  it('sends the camelCase refreshToken key and reads success.data', async () => {
    mockPost.mockResolvedValue({ data: { success: { data: tokenBody } } });

    await expect(authApi.refresh('refresh-1')).resolves.toEqual({
      accessToken: 'access-1',
      refreshToken: 'refresh-1',
    });
    expect(mockPost).toHaveBeenCalledWith('/api/auth/refresh', { refreshToken: 'refresh-1' });
  });

  it('changes the password as the signed-in user and returns the new tokens', async () => {
    mockPost.mockResolvedValue({ data: { success: { data: tokenBody } } });

    await expect(authApi.changePassword('access-0', 'old', 'Secret#123')).resolves.toEqual({
      accessToken: 'access-1',
      refreshToken: 'refresh-1',
    });
    expect(mockPost).toHaveBeenCalledWith(
      '/api/auth/password/change',
      { currentPassword: 'old', newPassword: 'Secret#123' },
      { headers: { Authorization: 'Bearer access-0' } },
    );
  });

  it('rejects a malformed success payload', async () => {
    mockPost.mockResolvedValue({ data: { success: { data: { access_token: 'only-one' } } } });

    await expect(authApi.refresh('refresh-1')).rejects.toBeInstanceOf(ApiError);
    await expect(authApi.refresh('refresh-1')).rejects.toMatchObject({ kind: 'parse' });
  });

  it('sends tokens to logout with a bearer header', async () => {
    mockPost.mockResolvedValue({ data: { message: 'Logged out successfully' } });

    await authApi.logout('access-1', 'refresh-1');

    expect(mockPost).toHaveBeenCalledWith(
      '/api/auth/logout',
      { refreshToken: 'refresh-1' },
      { headers: { Authorization: 'Bearer access-1' } },
    );
  });
});
