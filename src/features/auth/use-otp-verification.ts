import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useForm } from 'react-hook-form';

import { authApi, type OtpPurpose } from '@/api/auth-api';
import { useSessionStore } from '@/stores/session-store';

import { otpErrorMessage, resendErrorMessage } from './error-messages';
import { otpSchema, type OtpValues } from './schemas';

export const RESEND_COOLDOWN_SECONDS = 30;

type UseOtpVerificationInput = {
  userId: string;
  purpose: OtpPurpose;
  /** TTL reported by the backend; falls back to the 180 s server default. */
  expiresInSeconds?: number;
};

/**
 * Owns OTP entry, verification, and resend cooldown. Session state drives the
 * redirect, so a successful verification needs no navigation here.
 */
export function useOtpVerification({
  userId,
  purpose,
  expiresInSeconds = 180,
}: UseOtpVerificationInput) {
  const startSession = useSessionStore((state) => state.startSession);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [expiresIn, setExpiresIn] = useState(expiresInSeconds);

  const form = useForm<OtpValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
    mode: 'onBlur',
  });

  const clearSubmitError = () => setSubmitError(null);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    setSubmitError(null);
    setResendMessage(null);

    try {
      const tokens = await authApi.verifyOtp({ userId, otp: values.otp, purpose });

      // Different flow based on purpose
      if (purpose === 'REGISTER') {
        // Registration verification: redirect to login page
        // User needs to login manually with their credentials
        Alert.alert(
          'Account verified!',
          'Your account has been successfully verified. Please sign in to continue.',
          [
            {
              text: 'Sign in',
              onPress: () => router.replace('/login' as any),
            },
          ],
        );
      } else {
        // Login verification: auto-login with tokens
        await startSession(tokens);
      }
    } catch (error) {
      setSubmitError(otpErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  });

  const onResend = async () => {
    if (cooldown > 0 || resending) {
      return;
    }

    setResending(true);
    setSubmitError(null);
    setResendMessage(null);

    try {
      const response = await authApi.resendOtp(userId, purpose);
      const ttl = response.otp_expires_in_seconds ?? 180;
      setExpiresIn(ttl);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setResendMessage(`A new code was sent. It expires in ${Math.round(ttl / 60)} minutes.`);
    } catch (error) {
      setSubmitError(resendErrorMessage(error));
    } finally {
      setResending(false);
    }
  };

  return {
    form,
    onSubmit,
    onResend,
    submitting,
    submitError,
    clearSubmitError,
    resending,
    cooldown,
    resendMessage,
    expiresIn,
  };
}
