import { unwrapEnvelope, parsePayload } from './envelope';
import { publicClient } from './public-client';
import {
  authResponseSchema,
  otpSentResponseSchema,
  tokenResponseSchema,
  toTokenPair,
  type OtpSentResponse,
  type RegisterRequest,
  type TokenPair,
} from './schemas';

export type OtpPurpose = 'REGISTER' | 'LOGIN';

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
    console.log('Raw login response:', JSON.stringify(response.data, null, 2));

    const unwrapped = unwrapEnvelope(response.data);
    console.log('Unwrapped data:', JSON.stringify(unwrapped, null, 2));

    const payload = parsePayload(unwrapped, tokenResponseSchema);
    console.log('Parsed payload:', JSON.stringify(payload, null, 2));

    const tokenPair = toTokenPair(payload);
    console.log('Token pair created:', {
      hasAccessToken: !!tokenPair.accessToken,
      hasRefreshToken: !!tokenPair.refreshToken,
    });

    return tokenPair;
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
