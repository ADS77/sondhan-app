import { AxiosError, type AxiosResponse } from 'axios';

import { ApiError, extractErrorCode, toApiError } from '../errors';

function httpError(status: number, data: unknown): AxiosError {
  const response = {
    status,
    data,
    statusText: '',
    headers: {},
    config: { headers: {} },
  } as AxiosResponse;

  return new AxiosError('Request failed', String(status), undefined, undefined, response);
}

describe('toApiError', () => {
  it('keeps an existing ApiError unchanged', () => {
    const original = new ApiError('nope', { status: 400 });
    expect(toApiError(original)).toBe(original);
  });

  it('normalizes the standard ApiErrorResponse shape', () => {
    const error = toApiError(
      httpError(400, {
        status: 400,
        error: 'VALIDATION_FAILED',
        message: 'One or more fields are invalid',
        path: '/sondhan/api/user/me',
        details: [{ field: 'city', message: 'City must not be empty' }],
      }),
    );

    expect(error.status).toBe(400);
    expect(error.code).toBe('VALIDATION_FAILED');
    expect(error.message).toBe('One or more fields are invalid');
    expect(error.details).toEqual([{ field: 'city', message: 'City must not be empty' }]);
  });

  it('names the account that still needs its registration code', () => {
    const error = toApiError(httpError(403, { error: 'USER_NOT_VERIFIED', message: 'Not verified', user_id: 'u-1' }));

    expect(error).toMatchObject({ code: 'USER_NOT_VERIFIED', userId: 'u-1' });
  });

  it('normalizes the legacy RestApiResponse error shape', () => {
    const error = toApiError(
      httpError(401, {
        status: 'UNAUTHORIZED',
        statusCode: 'ERROR',
        error: { field: 'login', message: 'Invalid username or password' },
      }),
    );

    expect(error.status).toBe(401);
    expect(error.message).toBe('Invalid username or password');
    expect(error.details).toEqual([
      { field: 'login', message: 'Invalid username or password' },
    ]);
  });

  it('exposes JWT filter reasons as the error code', () => {
    expect(extractErrorCode({ status: 401, error: 'EXPIRED', message: 'Token has expired' })).toBe(
      'EXPIRED',
    );
    expect(extractErrorCode({ status: 401, error: 'REVOKED', message: '…' })).toBe('REVOKED');
  });

  it('classifies network failures', () => {
    const error = toApiError(new AxiosError('Network Error', 'ERR_NETWORK'));
    expect(error.kind).toBe('network');
    expect(error.isNetworkError).toBe(true);
  });

  it('classifies timeouts', () => {
    const error = toApiError(new AxiosError('timeout', 'ECONNABORTED'));
    expect(error.kind).toBe('timeout');
  });

  it('falls back to a status-specific message when the body is empty', () => {
    const error = toApiError(httpError(429, undefined));
    expect(error.message).toBe('Too many attempts. Please wait and try again.');
  });
});
