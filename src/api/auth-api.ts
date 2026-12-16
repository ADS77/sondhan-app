import { unwrapEnvelope, parsePayload } from './envelope';
import { publicClient } from './public-client';
import {
  authResponseSchema,
  otpSentResponseSchema,
  passwordResetSchema,
  resetCodeSentSchema,
  tokenResponseSchema,
  toTokenPair,
  type OtpSentResponse,
  type RegisterRequest,
  type TokenPair,
} from './schemas';

/** Signing in always needs the password, so a code only confirms a registration. */
export type OtpPurpose = 'REGISTER';

type VerifyOtpInput = {
  userId: string;
  otp: string;
  purpose: OtpPurpose;
};

/**
 * Authentication endpoints. All calls use the public client: no access token
 * is attached, and a 401 here must never trigger a refresh.
 */
export const authApi = {
  async login(identifier: string, password: string): Promise<TokenPair> {
    const response = await publicClient.post('/api/auth/login', { identifier, password });
    const unwrapped = unwrapEnvelope(response.data);
    const payload = parsePayload(unwrapped, tokenResponseSchema);
    return toTokenPair(payload);
  },

  async register(input: RegisterRequest): Promise<OtpSentResponse> {
    const response = await publicClient.post('/api/auth/register', input);
    return parsePayload(unwrapEnvelope(response.data), otpSentResponseSchema);
  },

  async verifyOtp({ userId, otp, purpose }: VerifyOtpInput): Promise<TokenPair> {
    const response = await publicClient.post('/api/auth/verify-otp', {
      user_id: userId,
      otp,
      purpose,
    });
    const payload = parsePayload(unwrapEnvelope(response.data), authResponseSchema);
    return toTokenPair(payload.token_response);
  },

  async resendOtp(userId: string, purpose: OtpPurpose): Promise<OtpSentResponse> {
    const response = await publicClient.post('/api/auth/resend-otp', {
      user_id: userId,
      purpose,
    });
    return parsePayload(unwrapEnvelope(response.data), otpSentResponseSchema);
  },

  /** Emails a reset code. The answer is the same when no such account exists. */
  async requestPasswordReset(identifier: string): Promise<void> {
    const response = await publicClient.post('/api/auth/password/forgot', { identifier });
    parsePayload(unwrapEnvelope(response.data), resetCodeSentSchema);
  },

  /** Trades the emailed code for the token that allows setting a new password. */
  async verifyPasswordResetCode(identifier: string, otpCode: string): Promise<string> {
    const response = await publicClient.post('/api/auth/password/reset', { identifier, otpCode });
    return parsePayload(unwrapEnvelope(response.data), passwordResetSchema).resetToken;
  },

  async completePasswordReset(token: string, newPassword: string): Promise<void> {
    await publicClient.post('/api/auth/password/reset/complete', { token, newPassword });
  },

  /** Signs out every device. The returned tokens replace the ones of this device. */
  async changePassword(
    accessToken: string | null,
    currentPassword: string,
    newPassword: string,
  ): Promise<TokenPair> {
    const response = await publicClient.post(
      '/api/auth/password/change',
      { currentPassword, newPassword },
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    return toTokenPair(parsePayload(unwrapEnvelope(response.data), tokenResponseSchema));
  },

  async refresh(refreshToken: string): Promise<TokenPair> {
    const response = await publicClient.post('/api/auth/refresh', { refreshToken });
    const payload = parsePayload(unwrapEnvelope(response.data), tokenResponseSchema);
    return toTokenPair(payload);
  },

  async logout(accessToken: string | null, refreshToken: string | null): Promise<void> {
    await publicClient.post(
      '/api/auth/logout',
      refreshToken ? { refreshToken } : {},
      accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : undefined,
    );
  },
};
