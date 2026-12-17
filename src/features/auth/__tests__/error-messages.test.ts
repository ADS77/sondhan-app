import { ApiError } from '@/api/errors';

import { loginErrorMessage, otpErrorMessage, resendErrorMessage } from '../error-messages';

describe('loginErrorMessage', () => {
  it('maps bad credentials to a generic message', () => {
    expect(loginErrorMessage(new ApiError('x', { status: 401, kind: 'http' }))).toBe(
      'Incorrect email/phone or password.',
    );
  });

  it('explains an unverified account', () => {
    expect(
      loginErrorMessage(
        new ApiError('User is not verified', {
          status: 403,
          code: 'USER_NOT_VERIFIED',
          kind: 'http',
        }),
      ),
    ).toContain('not verified');
  });

  it('keeps backend lockout details', () => {
    expect(
      loginErrorMessage(
        new ApiError('User account is locked. Try again after: 2026-11-20T10:00', {
          status: 403,
          code: 'ACCOUNT_LOCKED',
          kind: 'http',
        }),
      ),
    ).toContain('locked');
  });

  it('shows why an account is suspended', () => {
    const message = 'Your account is suspended. Reason: Asked donors for money';
    expect(loginErrorMessage(new ApiError(message, { status: 403, code: 'ACCOUNT_SUSPENDED', kind: 'http' }))).toBe(
      message,
    );
  });

  it('maps rate limits and network failures', () => {
    expect(loginErrorMessage(new ApiError('x', { status: 429, kind: 'http' }))).toContain(
      'Too many sign-in attempts',
    );
    expect(loginErrorMessage(new ApiError('offline', { kind: 'network' }))).toBe('offline');
  });

  it('joins field-level validation details', () => {
    expect(
      loginErrorMessage(
        new ApiError('Validation failed', {
          status: 400,
          kind: 'http',
          details: [{ message: 'Password must contain a digit' }],
        }),
      ),
    ).toBe('Password must contain a digit');
  });

  it('never surfaces a raw error for unknown failures', () => {
    expect(loginErrorMessage(new Error('secret internal detail'))).toBe(
      'Something went wrong. Please try again.',
    );
  });
});

describe('otpErrorMessage', () => {
  it('distinguishes invalid, expired, and reused codes', () => {
    expect(otpErrorMessage(new ApiError('x', { status: 400, code: 'INVALID_OTP' }))).toContain(
      'incorrect',
    );
    expect(otpErrorMessage(new ApiError('x', { status: 400, code: 'OTP_EXPIRED' }))).toContain(
      'expired',
    );
    expect(otpErrorMessage(new ApiError('x', { status: 409, code: 'OTP_ALREADY_USED' }))).toContain(
      'already used',
    );
  });

  it('maps OTP rate limits', () => {
    expect(otpErrorMessage(new ApiError('x', { status: 429, kind: 'http' }))).toContain(
      'Too many attempts',
    );
  });
});

describe('resendErrorMessage', () => {
  it('asks the user to wait on rate limit', () => {
    expect(resendErrorMessage(new ApiError('x', { status: 429, kind: 'http' }))).toContain(
      'wait',
    );
  });
});
